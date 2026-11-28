import { categoryLabels, languages, riskLabels, scanLabels, severityLabels, sourceLabels } from "../locales/en.js";

export const limits = { message: 5000, url: 2048 };

export function validateInput(type, value, language, messages) {
  const content = value.trim();
  if (!content) return type === "url" ? messages?.emptyUrl ?? "Enter a web address to continue." : messages?.emptyMessage ?? "Enter a message to continue.";
  if (content.length > limits[type]) return messages?.tooLong ?? "Shorten the input to fit the character limit.";
  if (type === "url") {
    const authority = /^https?:\/\/([^/?#]+)/i.exec(content)?.[1];
    if (!authority || authority.includes("@") || /[\s\\\x00-\x1f\x7f]/.test(content) || !URL.canParse(content)) {
      return messages?.invalidUrl ?? "Enter a complete HTTP or HTTPS address without login details.";
    }
  }
  const body = type === "url" ? { url: content, language } : { message: content, language };
  if (new TextEncoder().encode(JSON.stringify(body)).length > 16 * 1024) {
    return messages?.tooLarge ?? "This submission exceeds the request size limit. Shorten it and try again.";
  }
  return "";
}

const isText = (value) => typeof value === "string" && value.trim().length > 0;

export function readAssessment(response, type) {
  const data = response?.data;
  if (response?.success !== true || !data || data.scanType !== type ||
      !Object.hasOwn(scanLabels, data.scanType) || !Object.hasOwn(languages, data.language) ||
      !Object.hasOwn(categoryLabels, data.scamCategory) ||
      !["hybrid", "rule_based"].includes(data.analysisMode) ||
      ![data.scanId, data.summary, data.disclaimer, data.analyzedAt].every(isText) ||
      !Number.isFinite(Date.parse(data.analyzedAt))) return null;

  const { riskScore, riskLevel, warningSigns, recommendations } = data;
  if (!Object.hasOwn(riskLabels, riskLevel)) return null;
  if (riskScore === null) {
    if (riskLevel !== "unknown") return null;
  } else {
    if (!Number.isInteger(riskScore) || riskScore < 0 || riskScore > 100) return null;
    const expected = riskScore < 25 ? "low" : riskScore < 50 ? "caution" : riskScore < 75 ? "elevated" : "high";
    if (riskLevel !== expected) return null;
  }

  if (!Array.isArray(warningSigns) || warningSigns.length > 20 || !warningSigns.every((warning) =>
    warning && [warning.code, warning.title, warning.description].every(isText) &&
    Object.hasOwn(severityLabels, warning.severity) && Object.hasOwn(sourceLabels, warning.source)
  )) return null;
  if (!Array.isArray(recommendations) || recommendations.length > 10 || !recommendations.every(isText)) return null;
  return data;
}
