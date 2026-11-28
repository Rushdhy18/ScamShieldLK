import { isIP } from "node:net";
import { domainToUnicode } from "node:url";
import { urlAnalysisRequestSchema } from "../schemas/analysis.schema.js";

const MAX_EMBEDDED_URLS = 5;
const MAX_URL_LENGTH = 2048;

export function parseAnalysisUrl(value) {
  if (typeof value !== "string" || value.length > MAX_URL_LENGTH) return null;
  const checked = urlAnalysisRequestSchema.safeParse({ url: value });
  if (!checked.success) return null;

  const { url } = checked.data;
  const parsed = new URL(url);
  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const rawHost = url.slice(url.indexOf("://") + 3).split(/[/?#]/, 1)[0];
  const ipVersion = isIP(hostname.replace(/^\[|\]$/g, ""));
  const rawHostname = ipVersion === 6 ? rawHost.split("]")[0] + "]" : rawHost.split(":")[0];

  return {
    protocol: parsed.protocol,
    hostname,
    pathname: parsed.pathname,
    query: parsed.search,
    rawHostname,
    unicodeHostname: domainToUnicode(hostname),
    ipVersion,
  };
}

export function extractEmbeddedUrls(message) {
  const urls = new Set();
  const text = message.replace(/\bhttps?:\/\/[^\s<>"']+/gi, (token) => {
    if (urls.size < MAX_EMBEDDED_URLS) {
      const candidate = token.replace(/[.!?,;:}\]]+$/, (ending) => {
        // Preserve the closing bracket of a bare IPv6 hostname.
        return ending.startsWith("]") && /^https?:\/\/\[/i.test(token) ? "]" : "";
      }).replace(/\)+$/, "");
      urls.add(candidate);
    }
    // Keep link context for message rules without matching terms inside the URL.
    const punctuation = token.match(/[.!?]+$/)?.[0] ?? "";
    return " link " + punctuation;
  });

  return { urls: [...urls], text };
}
