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

export function generateRecommendations({ scanType, riskLevel, warningSigns, scamCategory }, suggestions = []) {
  const codes = new Set(warningSigns.map(({ code }) => code));
  const advice = new Set();
  const verify = "Verify the request through an official app, website or phone number you obtain independently.";

  if (codes.has("otp_request") || codes.has("password_request")) {
    advice.add("Keep passwords, PINs and one-time codes private.");
    advice.add(verify);
  }
  if (codes.has("advance_payment") || codes.has("sensitive_information_request") || paymentCategories.has(scamCategory)) {
    advice.add("Wait until you verify the recipient and request before sending money or personal details.");
    advice.add("If you already sent money or shared banking details, contact your financial institution promptly through its official channels.");
  }
  if ((scanType === "url" && warningSigns.length) || [...codes].some((code) => linkCodes.has(code))) {
    advice.add("Leave the submitted link unopened. Find the organisation's official website or app independently.");
  }
  if (codes.has("impersonation")) advice.add(verify);
  if (codes.has("urgency") || codes.has("social_engineering")) {
    advice.add("Pause before acting and check the request with a trusted person or organisation.");
  }
  if (riskLevel === "unknown") advice.add("There is too little information to assess the risk. " + verify);
  else if (riskLevel === "low") advice.add("Few warning indicators were found. Verify unexpected requests independently.");
  if (!advice.size) advice.add(verify);

  for (const text of suggestions) {
    if (additionalAdvice.get(text)?.some((code) => codes.has(code))) advice.add(text);
  }
  return [...advice].slice(0, 8);
}
