import { parseAnalysisUrl } from "../utils/url.utils.js";
import { makeFinding } from "./findings.js";

const shorteners = new Set(["bit.ly", "t.co", "tinyurl.com", "is.gd", "ow.ly", "cutt.ly", "rb.gy"]);
const embeddedSuffixes = new Set(["com", "org", "net", "gov", "edu", "lk"]);
const identityWords = /^(?:account|auth|bank|billing|login|payment|secure|signin|support|verify)$/;
const sensitivePath = /(?:^|[/?&#=_.-])(?:account|login|signin|password|verify|payment|reward|claim)(?=$|[/?&#=_.-])/i;

function misleadingHostname(labels) {
  // A domain-like prefix buried in the hostname is a clue, not a registrable-domain check.
  return labels.some((label, index) =>
    index >= 1 && index < labels.length - 2 && embeddedSuffixes.has(label) &&
    labels.slice(0, index).some((part) => /^(?:www|bank|account|auth|login|secure|verify)$/.test(part))
  );
}

function unusualEncoding(url) {
  const hostWasEncoded = url.rawHostname.includes("%");
  const alternateIpv4 = url.ipVersion === 4 &&
    url.rawHostname.replace(/\.$/, "") !== url.hostname;
  // Focus on hidden delimiters, control bytes and double encoding. Common escapes such as %20 are normal.
  const confusingEscape = /%(?:25(?:2[e-f]|3[af]|4[0]|5[c])|00|0[ad]|5c)/i;
  const encodedSeparator = /%2f|%3f|%23|%40/i;
  return hostWasEncoded || alternateIpv4 || confusingEscape.test(url.pathname + url.query) ||
    (encodedSeparator.test(url.pathname) && (url.pathname.match(/%[0-9a-f]{2}/gi)?.length ?? 0) >= 3);
}

export function analyzeUrlRules(value, { shortenerHosts = shorteners } = {}) {
  const url = parseAnalysisUrl(value);
  if (!url) return { findings: [], suggestedCategory: "unknown", hasSufficientEvidence: false };

  const findings = [];
  if (url.protocol === "http:") findings.push(makeFinding("insecure_protocol"));
  if (shortenerHosts.has(url.hostname)) findings.push(makeFinding("shortened_url"));
  if (url.ipVersion) findings.push(makeFinding("ip_address_url"));

  const labels = url.hostname.split(".");
  const misleading = !url.ipVersion && misleadingHostname(labels);
  const encoded = unusualEncoding(url);
  if (misleading) findings.push(makeFinding("misleading_subdomain"));
  if (encoded) findings.push(makeFinding("encoded_url"));

  const mixedLookalikeScripts = url.unicodeHostname.split(".").some((label) =>
    /\p{Script=Latin}/u.test(label) && /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(label)
  );
  const stackedIdentity = labels.some((label) =>
    label.includes("-") && new Set(label.split("-").filter((word) => identityWords.test(word))).size >= 2
  );
  const unusualDomain = !url.ipVersion && !misleading && sensitivePath.test(url.pathname) &&
    (stackedIdentity || mixedLookalikeScripts);
  if (unusualDomain) findings.push(makeFinding("suspicious_domain"));

  return {
    findings,
    suggestedCategory: misleading || unusualDomain || (encoded && url.ipVersion) ? "malicious_link" : "unknown",
    // A valid web address is enough evidence to report that the syntax checks
    // found no warning signs. This does not claim that the unvisited site is safe.
    hasSufficientEvidence: true,
  };
}
