const safePathParts = new Set([
  "account", "accounts", "auth", "banking", "billing", "claim", "confirm",
  "delivery", "invoice", "login", "payment", "prize", "reset", "reward", "secure",
  "signin", "sign-in", "support", "update", "verify",
]);

const highSensitivity = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----|\b(?:seed phrase|recovery phrase|session cookie|backup codes?)\s*[:=]/iu;
const hiddenFormatting = /[\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu;
const urlToken = /(?:\bhttps?:\/\/[^\s<>]+|(?<![\p{L}\p{N}@./-])(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d{1,5})?[/?#][^\s<>]*)/giu;
const accountAssignment = /\b((?:otp|pin|password|passcode|passphrase|cvv|api[\s_-]?key|(?:auth(?:entication)?|access|refresh|session|bearer) token|(?:bank )?account (?:no|number)|(?:payment |credit |debit )?card (?:no|number)|(?:national |personal )?id (?:no|number)|passport (?:no|number))\s*[:=][ \t]*)[^\r\n]+/giu;
const namedSecret = /\b((?:password|passcode|passphrase|pin|api[\s_-]?key|(?:auth|access|refresh|session) token)\s+is\s+)(?!required\b|needed\b|incorrect\b|invalid\b|expired\b|private\b|sensitive\b|requested\b|asked\b|safe\b|reset\b|changed\b|used\b)[^\r\n]+/giu;
const namedNumber = /\b((?:otp|pin|cvv|one[- ]time code|verification code)\s+(?:is\s+)?)[\p{Nd}](?:[ .-]{0,2}\p{Nd}){2,11}/giu;
const email = /[\p{L}\p{N}._%+'-]+@(?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,}/gu;
const knownToken = /\b(?:bearer[ \t]+[a-z0-9._~+/-]{8,}|(?:aiza|aq\.|gh[pousr]_|github_pat_|sk[-_]|xox[baprs]-)[a-z0-9._-]{12,}|eyJ[a-z0-9_-]{5,}\.[a-z0-9_-]{5,}\.[a-z0-9_-]{5,})/giu;
const numeric = /(?<![\p{L}\p{N}])(?:\+|\()?\p{Nd}(?:[ \t().-]{0,2}\p{Nd}){3,}(?:[vVxX]\b)?(?![\p{L}\p{N}])/gu;
const opaque = /\b[a-z0-9_+/-]{24,}={0,2}\b/gi;

function cleanHost(hostname) {
  if (hostname.startsWith("[") || /^\d+(?:\.\d+){3}$/.test(hostname)) return "[IP_ADDRESS]";
  return hostname.split(".").map((label) => {
    if (!label || /[0-9]{4,}/.test(label) || (label.length > 28 && !label.startsWith("xn--"))) {
      return "[REDACTED_HOST_LABEL]";
    }
    return label;
  }).join(".");
}

export function minimizeSubmittedUrl(value) {
  if (typeof value !== "string" || value.length > 2048 || /[\s\\\x00-\x1f\x7f]/.test(value)) return null;
  if (!/^https?:\/\/[^/?#]+/i.test(value)) return null;
  const url = URL.parse(value);
  if (!url?.hostname) return null;

  const path = url.pathname.split("/").slice(1, 13)
    .map((part) => part && (safePathParts.has(part.toLowerCase()) ? part.toLowerCase() : "[REDACTED_PATH]"))
    .join("/");
  const rawAuthority = /^https?:\/\/([^/?#]+)/i.exec(value)[1];
  const rawHost = rawAuthority.slice(rawAuthority.lastIndexOf("@") + 1);
  return {
    protocol: url.protocol,
    hostname: cleanHost(url.hostname),
    nonDefaultPort: Boolean(url.port),
    path: "/" + path,
    hadQuery: value.split("#", 1)[0].includes("?"),
    hadUserInfo: rawAuthority.includes("@"),
    hadEncodedComponents: /%[0-9a-f]{2}/i.test(rawHost + url.pathname),
  };
}

export function minimizeSubmittedMessage(value) {
  if (typeof value !== "string" || value.length > 5000) return null;
  const text = value.normalize("NFKC").replace(hiddenFormatting, "");
  if (text.length > 5000 || highSensitivity.test(text)) return null;

  // Insert only neutral markers before text redaction. Keep the bounded URL metadata separate.
  const embeddedUrls = [];
  let malformedUrl = false;
  const sanitized = text.replace(urlToken, (token) => {
    const candidate = token.replace(/[),.!;"'”’]+$/, "");
    const full = /^https?:\/\//i.test(candidate) ? candidate : "https://" + candidate;
    const url = minimizeSubmittedUrl(full);
    if (!url) malformedUrl = true;
    if (url && embeddedUrls.length < 5) embeddedUrls.push(url);
    return "[LINK]";
  }).replace(accountAssignment, "$1[REDACTED_SECRET]")
    .replace(namedSecret, "$1[REDACTED_SECRET]")
    .replace(namedNumber, "$1[REDACTED_CODE]")
    .replace(email, "[REDACTED_EMAIL]")
    .replace(knownToken, "[REDACTED_TOKEN]")
    .replace(numeric, "[REDACTED_NUMBER]")
    .replace(opaque, (candidate) => /\d/.test(candidate) ? "[REDACTED_TOKEN]" : candidate);

  if (malformedUrl || !sanitized.trim() || !sanitized.replace(/\[[A-Z_]+\]/g, "").match(/\p{L}/u) && !embeddedUrls.length) {
    return null;
  }
  return { text: sanitized, embeddedUrls };
}

export function containsSensitiveOutput(value) {
  // Compare against the original normalization so presentation-only normalization is harmless.
  const normalized = value.normalize("NFKC").replace(hiddenFormatting, "");
  const sanitized = minimizeSubmittedMessage(normalized);
  return !sanitized || sanitized.text !== normalized || sanitized.embeddedUrls.length > 0;
}
