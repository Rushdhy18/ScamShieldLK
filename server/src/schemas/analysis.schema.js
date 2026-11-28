import { z } from "zod";
import {
  ANALYSIS_MODES,
  API_ERROR_CODES,
  DEFAULT_LANGUAGE,
  RISK_LEVELS,
  SCAM_CATEGORIES,
  SCAN_TYPES,
  SUPPORTED_LANGUAGES,
  WARNING_CODES,
  WARNING_SEVERITIES,
  WARNING_SOURCES,
} from "../constants/analysis.constants.js";
import { getRiskLevel } from "../utils/risk.utils.js";

const text = (max) => z.string().trim().min(1).max(max);
const language = z.enum(SUPPORTED_LANGUAGES);
const scamCategory = z.enum(SCAM_CATEGORIES);
const summary = text(1000);
const recommendations = z.array(text(300)).max(10);

export const messageAnalysisRequestSchema = z.strictObject({
  message: text(5000),
  language: language.default(DEFAULT_LANGUAGE),
});

function isHttpUrl(value) {
  // Require an explicit authority and reject characters that the URL parser silently repairs.
  const authority = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
  if (!authority || authority.includes("@") || /[\s\\\x00-\x1f\x7f]/.test(value)) return false;

  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const urlAnalysisRequestSchema = z.strictObject({
  url: text(2048).refine(isHttpUrl, "Provide an absolute HTTP or HTTPS URL without credentials."),
  language: language.default(DEFAULT_LANGUAGE),
});

export const screenshotAnalysisRequestSchema = z.strictObject({
  imageData: z.string().min(4).max(4_194_304).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  mimeType: z.enum(["image/png", "image/jpeg", "image/webp"]),
  language: language.default(DEFAULT_LANGUAGE),
  confirmed: z.literal(true),
});

const findingSchema = z.strictObject({
  code: z.enum(WARNING_CODES),
  title: text(120),
  description: text(500),
  severity: z.enum(WARNING_SEVERITIES),
});

const warningSchema = findingSchema.extend({ source: z.enum(WARNING_SOURCES) });
const riskScoreSchema = z.number().int().min(0).max(100).nullable();

const analysisDataSchema = z.strictObject({
  scanId: text(128),
  scanType: z.enum(SCAN_TYPES),
  riskScore: riskScoreSchema,
  riskLevel: z.enum(RISK_LEVELS),
  scamCategory,
  summary,
  warningSigns: z.array(warningSchema).max(20),
  recommendations,
  language,
  analysisMode: z.enum(ANALYSIS_MODES),
  disclaimer: text(500),
  analyzedAt: z.iso.datetime({ offset: true }),
}).refine(({ riskScore, riskLevel }) => getRiskLevel(riskScore) === riskLevel, {
  path: ["riskLevel"],
  error: "Risk level does not match the score.",
  when: ({ value }) => riskScoreSchema.safeParse(value?.riskScore).success,
});

export const analysisResponseSchema = z.strictObject({
  success: z.literal(true),
  data: analysisDataSchema,
});

export const geminiResultSchema = z.strictObject({
  findings: z.array(findingSchema).max(20),
  suggestedCategory: scamCategory,
  summary,
  recommendations,
  language,
  hasSufficientEvidence: z.boolean(),
});

export const screenshotGeminiResultSchema = geminiResultSchema.extend({
  extractedText: z.string().trim().max(5000),
});

export const apiErrorResponseSchema = z.strictObject({
  success: z.literal(false),
  error: z.strictObject({
    code: z.enum(API_ERROR_CODES),
    message: text(300),
  }),
});
