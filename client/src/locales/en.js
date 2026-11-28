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

export const copy = {
  ...ui,
  skip: "Skip to scanner",
  menuOpen: "Open navigation", menuClose: "Close navigation", languageLabel: "Analysis language",
  hero: { eyebrow: "Digital safety for Sri Lanka", first: "Think Before", second: "You Click.",
    body: "Check suspicious messages and links for warning signs. Get practical guidance on what to do next.",
    action: "Open scanner" },
  scannerText: { heading: "Scam scanner", intro: "Paste the message or web address you want to check.",
    mode: "Scan type", example: "Try an example", prize: "Prize notice", account: "Account alert",
    analyze: "Analyze", retry: "Try again", clear: "Clear", analyzing: "Analyzing", unavailable: "Analysis unavailable",
    privacy: "Protect your privacy.", privacyBody: "Remove passwords, OTPs and bank details before scanning. When AI analysis is enabled, relevant parts of your submission may be sent to Google Gemini after automated redaction.",
    requested: "Requested language", readyStatus: "Risk assessment ready.", count: (used, max) => used + " / " + max },
  validation: { emptyMessage: "Enter a message to continue.", emptyUrl: "Enter a web address to continue.",
    tooLong: "Shorten the input to fit the character limit.", invalidUrl: "Enter a complete HTTP or HTTPS address without login details.",
    tooLarge: "This submission exceeds the request size limit. Shorten it and try again." },
  result: { heading: "Risk assessment", scanType: "Scan type", category: "Potential category", language: "Language",
    analyzed: "Analyzed", hybrid: "Local rules and AI-assisted analysis contributed to this report.",
    rules: "Local rules only. AI analysis was disabled, unavailable or supplied no usable findings.",
    original: (name) => "This report remains in " + name + ". Analyze again for a new report.",
    fallback: (wanted, actual) => "The " + wanted + " explanation was unavailable. The response is in " + actual + ".",
    warnings: "Warning signs", severity: "severity", none: "No warning signs were reported. Verify unexpected requests independently.",
    actions: "What you can do", noActions: "No specific recommendations were provided.",
    heuristic: "Heuristic risk indicator", unknown: "There was too little evidence to assign a risk score." },
  tips: { heading: "Safety tips", intro: "What to do when a message or link feels suspicious.", items: [
    ["Keep codes private", "Never share passwords, OTPs or bank details over a message or call."],
    ["Verify the sender", "Check an unexpected request with the person through a channel you already trust."],
    ["Leave unknown links unopened", "Use a saved bookmark or type the organisation's known address yourself."],
    ["Pause under pressure", "Take time to check urgent demands and prizes that sound too good to be true."],
    ["Use official channels", "Call the number listed on an organisation's official website or on your card."] ] },
  footer: { project: "A university hackathon project for digital safety in Sri Lanka.",
    guidance: "Use these assessments as guidance and verify sensitive requests independently.",
    loading: "Checking connection", online: "Backend connected", offline: "Backend unavailable", retry: "Check connection" },
  scanLabels, riskLabels, categoryLabels, severityLabels, sourceLabels,
};
