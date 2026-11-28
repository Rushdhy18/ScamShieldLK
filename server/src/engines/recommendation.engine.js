const linkCodes = new Set([
  "suspicious_link", "suspicious_domain", "misleading_subdomain", "shortened_url",
  "ip_address_url", "encoded_url", "insecure_protocol",
]);
const paymentCategories = new Set(["financial_scam", "shopping_scam", "lottery_prize"]);

// Optional, public wording the model may select when it fits an accepted indicator.
export const additionalAdvice = new Map([
  ["Review recent account activity in the official app.", ["otp_request", "password_request", "sensitive_information_request"]],
  ["Save a copy of the request for your own records.", ["impersonation", "advance_payment", "social_engineering"]],
]);

export function generateRecommendations({ scanType, riskLevel, warningSigns, scamCategory, language = "en" }, suggestions = []) {
  const codes = new Set(warningSigns.map(({ code }) => code));
  const advice = new Set();
  const wording = reportLocale(language).advice;
  const verify = wording.verify;

  if (codes.has("otp_request") || codes.has("password_request")) {
    advice.add(wording.secrets);
    advice.add(verify);
  }
  if (codes.has("advance_payment") || codes.has("sensitive_information_request") || paymentCategories.has(scamCategory)) {
    advice.add(wording.payment);
    advice.add(wording.bank);
  }
  if ((scanType === "url" && warningSigns.length) || [...codes].some((code) => linkCodes.has(code))) {
    advice.add(wording.link);
  }
  if (codes.has("impersonation")) advice.add(verify);
  if (codes.has("urgency") || codes.has("social_engineering")) {
    advice.add(wording.pause);
  }
  if (riskLevel === "unknown") advice.add(wording.unknown);
  else if (riskLevel === "low") advice.add(wording.low);
  if (!advice.size) advice.add(verify);

  for (const text of language === "en" ? suggestions : []) {
    if (additionalAdvice.get(text)?.some((code) => codes.has(code))) advice.add(text);
  }
  return [...advice].slice(0, 8);
}
import { reportLocale } from "../locales/reports.js";
