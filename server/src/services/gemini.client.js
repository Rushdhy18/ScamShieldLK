import { GoogleGenAI } from "@google/genai";

export function createGeminiClient(apiKey) {
  // The Interactions SDK can log request metadata and payloads at verbose levels.
  const logLevel = process.env.GEMINI_NEXT_GEN_API_LOG?.trim().toLowerCase();
  if (logLevel && !["off", "warn", "error"].includes(logLevel)) return null;
  return new GoogleGenAI({
    apiKey,
    vertexai: false,
    apiVersion: "v1beta",
    httpOptions: {
      baseUrl: "https://generativelanguage.googleapis.com",
      retryOptions: { attempts: 0 },
    },
  });
}

export function requestGeminiAnalysis(client, { model, input, instructions, schema, signal, timeoutMs }) {
  return client.interactions.create({
    model,
    input,
    system_instruction: instructions,
    response_format: { type: "text", mime_type: "application/json", schema },
    store: false,
    generation_config: { max_output_tokens: 4096 },
  }, {
    headers: { "Api-Revision": "2026-05-20" },
    maxRetries: 0,
    timeout: timeoutMs,
    signal,
    fetchOptions: { redirect: "error" },
  });
}
