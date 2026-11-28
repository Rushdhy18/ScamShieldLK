import { analyzeMessageRules } from "./message.engine.js";
import { analyzeUrlRules } from "./url.engine.js";

// Index only what the provider can see. Each citation refers to one sentence or one address.
export function evidenceItems(scanType, minimized) {
  if (scanType === "url") return [{ url: minimized }];
  const sentences = minimized.text.split(/[.!?;\r\n]+/u).map((text) => text.trim()).filter(Boolean);
  return [...sentences.slice(0, 64).map((text) => ({ text })),
    ...minimized.embeddedUrls.map((url) => ({ url }))];
}

// Narrow contextual readings that require both a model suggestion and a matching request.
// Anchor the whole sentence so protective advice and mere mentions cannot qualify.
const contextual = {
  otp_request: [
    /^(?:please )?(?:text|message|read)(?: me| us)?(?: back)? (?:the|your) (?:six[- ]digit (?:sign[- ]in |login )?code|sign[- ]in code|one[- ]time code)$/i,
    /^ඔබේ (?:OTP|එක් වරක් භාවිත කරන) කේතය මට එවන්න$/iu,
    /^உங்கள் (?:OTP|ஓடிபி) குறியீட்டை எனக்கு அனுப்புங்கள்$/iu,
  ],
  social_engineering: [
    /^(?:please )?(?:leave (?:your |the )?(?:bank|manager|family) out of this|handle this without (?:telling|involving) (?:your |the )?(?:bank|manager|family))$/i,
  ],
  advance_payment: [
    /^(?:please )?(?:wire|transfer|send) (?:the |a |your )?(?:deposit|fee|payment) (?:first |in advance )?to (?:unlock|release|collect|secure) (?:the |a |your )?(?:job offer|prize|loan)$/i,
  ],
};

function urlSupports(url, code) {
  if (code === "ip_address_url") return url.hostname === "[IP_ADDRESS]";
  if (code === "insecure_protocol") return url.protocol === "http:";
  if (!["shortened_url", "misleading_subdomain", "suspicious_domain"].includes(code) ||
      url.hostname.includes("[")) return false;
  // Reuse syntax checks on visible fields. Hidden query values and path words cannot corroborate AI.
  const visibleAddress = url.protocol + "//" + url.hostname + url.path;
  return analyzeUrlRules(visibleAddress).findings.some((finding) => finding.code === code);
}

export function checkEvidence(code, item) {
  if (item?.url) return urlSupports(item.url, code) ? "rule" : null;
  if (!item?.text) return null;
  if (analyzeMessageRules(item.text).findings.some((finding) => finding.code === code)) return "rule";
  return contextual[code]?.some((pattern) => pattern.test(item.text)) ? "context" : null;
}
