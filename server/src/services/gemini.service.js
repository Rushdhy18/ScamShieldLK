import { z } from "zod";
import { MAX_GEMINI_TIMEOUT_MS } from "../../../shared/analysis-timeouts.js";
import { DEFAULT_LANGUAGE, SCAN_TYPES, SUPPORTED_LANGUAGES } from "../constants/analysis.constants.js";
import { scamAnalysisInstructions } from "../prompts/scam-analysis.prompt.js";
import { evidenceItems } from "../engines/ai-evidence.js";
import {
  geminiResultSchema, messageAnalysisRequestSchema, urlAnalysisRequestSchema,
} from "../schemas/analysis.schema.js";
import { containsSensitiveOutput, minimizeSubmittedMessage, minimizeSubmittedUrl } from "../utils/redaction.utils.js";
import { createGeminiClient, requestGeminiAnalysis } from "./gemini.client.js";

const requestSchema = z.strictObject({
  scanType: z.enum(SCAN_TYPES),
  content: z.string(),
  language: z.enum(SUPPORTED_LANGUAGES).default(DEFAULT_LANGUAGE),
});
const scripts = { en: /\p{Script=Latin}/u, si: /\p{Script=Sinhala}/u, ta: /\p{Script=Tamil}/u };
const blockedReasons = new Set(["SAFETY", "SAFETY_BLOCKED", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"]);
const MAX_RESPONSE_LENGTH = 30_000;

// Derive the provider schema from the contract, retaining only supported keywords.
function providerSchema(schema) {
  const result = { type: schema.type };
  // Gemini rejects the nested findings schema when maxItems expands its
  // constraint state space. Bound array sizes after generation with Zod.
  for (const field of ["enum", "required", "additionalProperties"]) {
    if (Object.hasOwn(schema, field)) result[field] = schema[field];
  }
  if (schema.properties) {
    result.properties = Object.fromEntries(Object.entries(schema.properties)
      .map(([name, value]) => [name, providerSchema(value)]));
  }
  if (schema.items) result.items = providerSchema(schema.items);
  return result;
}
const responseSchema = providerSchema(z.toJSONSchema(geminiResultSchema, { io: "input" }));
// Private wire field. Strip it before validating the established service result.
const citedSchema = structuredClone(responseSchema);
const wireFinding = citedSchema.properties.findings.items;
wireFinding.properties.evidenceIndex = { type: "integer" };
wireFinding.required.push("evidenceIndex");

export class GeminiUnavailableError extends Error {
  constructor(reason) {
    super("Gemini analysis is unavailable.");
    this.name = "GeminiUnavailableError";
    this.reason = reason;
  }
}

function unavailable(reason) {
  return new GeminiUnavailableError(reason);
}

function timeoutFrom(value) {
  const parsed = typeof value === "string" && /^\d{1,5}$/.test(value.trim()) ? Number(value) : NaN;
  return Number.isSafeInteger(parsed) && parsed >= 100 && parsed <= MAX_GEMINI_TIMEOUT_MS ? parsed : 12_000;
}

function matchesLanguage(text, language) {
  const letters = text.match(/\p{L}/gu) ?? [];
  return letters.length > 0 && letters.filter((letter) => scripts[language].test(letter)).length / letters.length >= 0.5;
}

function reasonFromError(error) {
  const details = error?.error?.error ?? error?.error;
  const reason = details?.reason ?? details?.status ?? details?.code;
  const reasons = Array.isArray(details?.details) ? details.details.map((item) => item?.reason) : [];
  if (blockedReasons.has(reason) || reasons.some((item) => blockedReasons.has(item))) return "safety_blocked";
  if (error?.status === 401 || reason === "UNAUTHENTICATED" || reasons.includes("API_KEY_INVALID")) return "authentication";
  if (error?.status === 403 || reason === "PERMISSION_DENIED") return "permission_denied";
  if (error?.status === 429 || reason === "RESOURCE_EXHAUSTED") return "quota_or_rate_limit";
  if (error?.status === 404 || ["NOT_FOUND", "MODEL_NOT_FOUND", "MODEL_NOT_SUPPORTED"].includes(reason)) {
    return "model_unavailable";
  }
  if (error?.status === 408 || error?.status === 504 ||
      [error?.name, error?.constructor?.name].some((name) =>
        name === "APIConnectionTimeoutError" || name === "TimeoutError")) return "timeout";
  if (error?.status === 400 || error?.status === 422) return "provider_rejected";
  if (error instanceof TypeError || error?.constructor?.name === "APIConnectionError" ||
      ["ECONNRESET", "ENOTFOUND", "ECONNREFUSED", "ETIMEDOUT"].includes(error?.code)) return "network";
  return "provider_error";
}

function textFromResponse(response) {
  const steps = Array.isArray(response?.steps) ? response.steps : [];
  const output = steps.findLast((step) => step?.type === "model_output");
  const providerReason = response?.error?.code ?? response?.error?.type ?? response?.error?.reason;
  const finishReason = output?.finish_reason ?? response?.finish_reason;
  if (blockedReasons.has(String(providerReason).toUpperCase()) ||
      blockedReasons.has(String(finishReason).toUpperCase())) throw unavailable("safety_blocked");
  if (steps.some((step) => typeof step?.type === "string" && step.type.endsWith("_call"))) {
    throw unavailable("invalid_output");
  }
  if (response?.status !== "completed") {
    if (response?.status === "incomplete") throw unavailable("incomplete_response");
    if (response?.status === "failed" || response?.status === "cancelled" || response?.status === "requires_action") {
      throw unavailable("provider_error");
    }
    throw unavailable("empty_response");
  }
  if (typeof response.output_text === "string") return response.output_text;
  const parts = output?.content ?? response.outputs;
  return Array.isArray(parts)
    ? parts.filter((part) => part?.type === "text" && typeof part.text === "string").map(({ text }) => text).join("")
    : "";
}

function validateResult(raw, language, apiKey, items) {
  if (!raw.trim()) throw unavailable("empty_response");
  if (raw.length > MAX_RESPONSE_LENGTH) throw unavailable("invalid_output");

  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw unavailable("invalid_json");
  }
  const citations = new Map();
  if (items && Array.isArray(value?.findings)) {
    for (const finding of value.findings) {
      if (!Number.isSafeInteger(finding?.evidenceIndex) || !Object.hasOwn(items, finding.evidenceIndex)) {
        throw unavailable("invalid_output");
      }
      citations.set(finding.code, items[finding.evidenceIndex]);
      delete finding.evidenceIndex;
    }
  }
  const checked = geminiResultSchema.safeParse(value);
  if (!checked.success) throw unavailable("invalid_output");
  const data = checked.data;
  if ((!data.hasSufficientEvidence && data.findings.length) ||
      (!data.findings.length && data.suggestedCategory !== "unknown") ||
      new Set(data.findings.map(({ code }) => code)).size !== data.findings.length) {
    throw unavailable("inconsistent_evidence");
  }

  const prose = [data.summary, ...data.recommendations,
    ...data.findings.flatMap(({ title, description }) => [title, description])];
  if (prose.some((text) => text.includes(apiKey) || containsSensitiveOutput(text))) {
    throw unavailable("sensitive_output");
  }
  if (data.language !== language || prose.some((text) => !matchesLanguage(text, language))) {
    throw unavailable("language_mismatch");
  }
  return items ? { result: data, citations } : data;
}

export function createGeminiAnalyzer({ env = process.env, createClient = createGeminiClient } = {}) {
  let client;
  let clientKey;

  return async function analyzeWithGemini(request, { withEvidence = false } = {}) {
    const checked = requestSchema.safeParse(request);
    if (!checked.success) throw unavailable("invalid_request");
    const { scanType, content, language } = checked.data;
    const isMessage = scanType === "message";
    const inputBody = isMessage ? { message: content, language } : { url: content, language };
    const inputSchema = isMessage ? messageAnalysisRequestSchema : urlAnalysisRequestSchema;
    const input = inputSchema.safeParse(inputBody);
    if (!input.success) throw unavailable("invalid_request");

    if (env.GEMINI_ENABLED?.trim().toLowerCase() !== "true") throw unavailable("disabled");
    const apiKey = env.GEMINI_API_KEY?.trim();
    const model = env.GEMINI_MODEL?.trim();
    if (!apiKey) throw unavailable("missing_api_key");
    if (!model || !/^gemini-[a-z0-9.-]{1,95}$/i.test(model)) throw unavailable("invalid_model_configuration");
    const timeoutMs = timeoutFrom(env.GEMINI_TIMEOUT_MS);
    const minimized = isMessage ? minimizeSubmittedMessage(input.data.message) : minimizeSubmittedUrl(input.data.url);
    if (!minimized) throw unavailable("privacy_blocked");

    const items = withEvidence ? evidenceItems(scanType, minimized) : undefined;
    const payload = JSON.stringify(items ? { scanType, evidence: items } : { scanType, content: minimized });
    if (payload.includes(apiKey)) throw unavailable("privacy_blocked");
    const controller = new AbortController();
    let timer;
    try {
      if (!client || apiKey !== clientKey) {
        client = createClient(apiKey);
        if (!client) throw unavailable("unsafe_sdk_logging");
        clientKey = apiKey;
      }
      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(unavailable("timeout"));
        }, timeoutMs);
      });
      const response = await Promise.race([
        requestGeminiAnalysis(client, {
          model,
          input: payload,
          instructions: scamAnalysisInstructions(language) + (items
            ? "\nEach finding must cite the zero-based evidenceIndex of the single evidence array item that supports it. Omit findings without a supporting item."
            : ""),
          schema: items ? citedSchema : responseSchema,
          signal: controller.signal,
          timeoutMs,
        }),
        deadline,
      ]);
      return validateResult(textFromResponse(response), language, apiKey, items);
    } catch (error) {
      if (controller.signal.aborted) throw unavailable("timeout");
      if (error instanceof GeminiUnavailableError) throw error;
      throw unavailable(reasonFromError(error));
    } finally {
      clearTimeout(timer);
    }
  };
}

export const analyzeWithGemini = createGeminiAnalyzer();
