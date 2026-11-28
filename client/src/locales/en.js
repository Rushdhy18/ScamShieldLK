export const languages = {
  en: { name: "English", option: "English" },
  si: { name: "Sinhala", option: "සිංහල" },
  ta: { name: "Tamil", option: "தமிழ்" },
};

export const scanLabels = { message: "Message", url: "URL" };
export const riskLabels = {
  low: "Low observed risk", caution: "Caution", elevated: "Elevated risk",
  high: "High risk", unknown: "Unable to determine",
};
export const categoryLabels = {
  phishing: "Phishing", financial_scam: "Financial scam", fake_job: "Fake job",
  lottery_prize: "Lottery or prize scam", impersonation: "Impersonation",
  shopping_scam: "Shopping scam", malicious_link: "Malicious link",
  social_engineering: "Social engineering", other: "Other warning signs", unknown: "Undetermined",
};
export const severityLabels = { low: "Low", medium: "Medium", high: "High" };
export const sourceLabels = { rules: "Rules", ai: "AI", both: "Rules and AI" };

export const ui = {
  navigation: { home: "Home", scanner: "Scanner", "safety-tips": "Safety Tips" },
  scanner: {
    message: { label: "Message to check", placeholder: "Paste a suspicious text, email or online offer here…" },
    url: { label: "URL to check", placeholder: "https://example.org/notice" },
    analyze: "Analyze",
    clear: "Clear",
    result: "Risk assessment",
    ready: "Your results will appear here",
    how: "Submit a message or URL to see its risk assessment, warning signs and steps you can take.",
  },
  errors: {
    VALIDATION_ERROR: "Check your input and try again.",
    INVALID_URL: "Enter a complete HTTP or HTTPS web address without login details.",
    PAYLOAD_TOO_LARGE: "The submission is too large. Shorten it and try again.",
    RATE_LIMIT_EXCEEDED: "Too many requests. Wait a moment before trying again.",
    NOT_FOUND: "The analysis service is not available yet.",
    ANALYSIS_UNAVAILABLE: "The analysis service is temporarily unavailable. Try again later.",
    NETWORK_ERROR: "Could not connect. Check your connection and try again.",
    REQUEST_TIMEOUT: "The request timed out. Try again.",
    INVALID_RESPONSE: "The service returned an unexpected response. Try again later.",
    DEFAULT: "Analysis could not be completed. Try again later.",
  },
};
