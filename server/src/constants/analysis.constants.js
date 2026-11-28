export const SCAN_TYPES = Object.freeze(["message", "url", "screenshot"]);
export const SUPPORTED_LANGUAGES = Object.freeze(["en", "si", "ta"]);
export const DEFAULT_LANGUAGE = "en";
export const RISK_LEVELS = Object.freeze(["low", "caution", "elevated", "high", "unknown"]);
export const SCAM_CATEGORIES = Object.freeze([
  "phishing",
  "financial_scam",
  "fake_job",
  "lottery_prize",
  "impersonation",
  "shopping_scam",
  "malicious_link",
  "social_engineering",
  "other",
  "unknown",
]);
export const WARNING_SEVERITIES = Object.freeze(["low", "medium", "high"]);
export const WARNING_SOURCES = Object.freeze(["rules", "ai", "both"]);
export const ANALYSIS_MODES = Object.freeze(["hybrid", "rule_based"]);
export const WARNING_CODES = Object.freeze([
  "urgency",
  "sensitive_information_request",
  "otp_request",
  "password_request",
  "unrealistic_reward",
  "advance_payment",
  "impersonation",
  "suspicious_domain",
  "shortened_url",
  "ip_address_url",
  "misleading_subdomain",
  "encoded_url",
  "insecure_protocol",
  "suspicious_link",
  "social_engineering",
  "other",
]);
export const API_ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_URL: "INVALID_URL",
  PAYLOAD_TOO_LARGE: "PAYLOAD_TOO_LARGE",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  ANALYSIS_UNAVAILABLE: "ANALYSIS_UNAVAILABLE",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  NOT_FOUND: "NOT_FOUND",
});
