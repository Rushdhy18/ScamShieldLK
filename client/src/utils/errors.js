import { ui } from "../locales/en.js";

export function analysisErrorCode(error) {
  const byStatus = { 400: "VALIDATION_ERROR", 404: "NOT_FOUND", 413: "PAYLOAD_TOO_LARGE",
    429: "RATE_LIMIT_EXCEEDED", 503: "ANALYSIS_UNAVAILABLE" };
  if (Object.hasOwn(ui.errors, error?.code)) return error.code;
  return byStatus[error?.status] ?? "DEFAULT";
}
