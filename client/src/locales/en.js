export const languages = {
  en: { name: "English", option: "English" },
  si: { name: "Sinhala", option: "සිංහල" },
  ta: { name: "Tamil", option: "தமிழ்" },
};

export const scanLabels = { message: "Message", url: "URL", screenshot: "Screenshot" };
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
  navigation: { home: "Home", scanner: "Scanner", recovery: "Recovery Assistant", "safety-tips": "Safety Tips" },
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
  screenshot: {
    drop: "Drop a screenshot here", formats: "PNG, JPEG or WebP · maximum 3 MB", browse: "Browse files",
    replace: "Replace image", remove: "Remove image", previewAlt: "Selected screenshot preview",
    unsupported: "Choose a PNG, JPEG or WebP screenshot.", tooLarge: "The screenshot must be 3 MB or smaller.",
    readError: "The screenshot could not be read.", privacyTitle: "Screenshot privacy.",
    privacy: "The image will be transmitted to Google Gemini. Crop or redact passwords, OTPs, account numbers, personal conversations and other sensitive details first; redaction is not automatic or guaranteed.",
    confirm: "I have reviewed the screenshot and consent to sending it to Gemini for analysis.",
    analyze: "Analyze screenshot", analyzing: "Analyzing screenshot", unavailable: "Screenshot AI is unavailable. Paste the visible text into Message mode instead.",
  },
  recovery: {
    heading: "Already interacted with a scam?", intro: "Tell us what happened and receive an immediate safety action plan.",
    generate: "Generate safety plan", reset: "Reset", plan: "Your recovery checklist",
    noSecrets: "Do not enter passwords, OTPs, account numbers or transaction details here.",
    priority: { urgent: "Urgent", important: "Important" },
    situations: { message: "I received a suspicious message.", link: "I clicked a suspicious link.", password: "I shared my password.", banking: "I shared my OTP or banking information.", money: "I transferred money.", application: "I installed a suspicious application." },
    actions: {
      message: ["Avoid responding.", "Verify the sender independently.", "Report and block the suspicious account where appropriate."],
      link: ["Close the suspicious page.", "Avoid entering further information.", "Review any downloads or permissions granted."],
      password: ["Change the affected password through the official website or app using a trusted device.", "Change any reused passwords.", "Enable multifactor authentication.", "Review active account sessions."],
      banking: ["Contact the bank or financial institution immediately using verified official contact details.", "Request appropriate account protection.", "Monitor recent transactions."],
      money: ["Contact the financial institution immediately about the suspicious transaction.", "Preserve receipts, messages and relevant evidence.", "Report the incident through verified official channels."],
      application: ["Stop using the suspicious application.", "If compromise is suspected, disconnect the affected device from networks.", "Seek trusted technical assistance.", "Use a separate trusted device to secure important accounts."],
    },
  },
  auth: {
    welcome: "Welcome back", loginIntro: "Sign in to your temporary ScamShield LK demo account.", registerHeading: "Create your account", registerIntro: "Guest scanning remains available without an account.",
    name: "Full name", email: "Email address", password: "Password", confirm: "Confirm password", show: "Show password", hide: "Hide password",
    signIn: "Sign in", create: "Create account", guest: "Continue as guest", logout: "Log out", noAccount: "New to ScamShield LK?", hasAccount: "Already have an account?",
    requirements: "Use at least 10 characters with a letter and a number.", mismatch: "The passwords do not match.", invalid: "Invalid email or password.", registerError: "The account could not be created. Please try again.",
    emailExists: "This email is already registered. Sign in instead.", validationError: "Check your name, email and password, then try again.", connectionError: "Could not connect to the server. Check that it is running, then try again.", rateLimited: "Too many attempts. Please wait a few minutes before trying again.",
  },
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

copy.profile = {
  heading: "My Profile", intro: "Manage your account and personalize your ScamShield LK experience.",
  loading: "Loading your account…", signedIn: "Signed in", personal: "Personal Information",
  fullName: "Full Name", email: "Email Address", appearance: "Appearance Preferences",
  light: "Light Mode", dark: "Dark Mode", language: "Language Preferences", chooseLanguage: "Choose your language",
  security: "Account Security", securityReminder: "Keep your account secure. Never disclose your password, OTP or sensitive banking information.",
  signOut: "Sign Out", quickActions: "Quick Actions", message: "Scan a Message", messageDescription: "Analyse suspicious messages and emails.",
  url: "Check a URL", urlDescription: "Inspect suspicious website address clues.",
  screenshot: "Scan a Screenshot", screenshotDescription: "Analyse a screenshot with AI when available.",
  recovery: "Recovery Assistant", recoveryDescription: "Get guidance after a potential scam.",
};
