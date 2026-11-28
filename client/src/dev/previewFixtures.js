const base = {
  scanType: "message",
  riskScore: 10,
  riskLevel: "low",
  scamCategory: "unknown",
  summary: "The fictional notice contains ordinary library hours.",
  warningSigns: [],
  recommendations: ["Verify unexpected requests through a known contact channel."],
  language: "en",
  analysisMode: "hybrid",
  disclaimer: "This example illustrates a heuristic assessment and cannot guarantee safety.",
  analyzedAt: "2026-11-28T05:30:00Z",
};

const otpRequest = {
  code: "otp_request",
  severity: "high",
  source: "both",
  title: "Request for an OTP",
  description: "The fictional sender asks for a one-time code to confirm account access.",
};

const urgentPrize = {
  code: "urgency",
  severity: "medium",
  source: "rules",
  title: "Pressure to respond",
  description: "The fictional prize notice asks the recipient to respond before noon.",
};

export const previews = [
  ["High risk", {
    riskScore: 80, riskLevel: "high", scamCategory: "phishing",
    summary: "A fictional account alert asks for a one-time code.",
    warningSigns: [otpRequest],
    recommendations: ["Keep the code private.", "Check your account through the official app."],
  }],
  ["Caution", {
    riskScore: 30, riskLevel: "caution", scamCategory: "lottery_prize",
    summary: "A fictional notice advertises a prize and sets a short deadline.",
    warningSigns: [urgentPrize],
  }],
  ["Low observed risk", {}],
  ["Unknown risk", {
    scanType: "url", riskScore: null, riskLevel: "unknown",
    summary: "The example URL https://example.invalid has too little context for an assessment.",
    recommendations: [],
  }],
  ["Rules only", {
    riskScore: 55, riskLevel: "elevated", scamCategory: "social_engineering",
    analysisMode: "rule_based",
    summary: "The fictional sender asks for an access code and sets a short deadline.",
    warningSigns: [{ ...otpRequest, source: "rules" }, urgentPrize],
  }],
].map(([label, overrides], index) => ({
  label,
  response: { success: true, data: { ...base, scanId: `preview-${index}`, ...overrides } },
}));
