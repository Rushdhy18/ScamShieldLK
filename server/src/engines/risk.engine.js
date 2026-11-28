import { DEFAULT_LANGUAGE } from "../constants/analysis.constants.js";
import { geminiResultSchema } from "../schemas/analysis.schema.js";
import { getRiskLevel } from "../utils/risk.utils.js";
import { makeFinding } from "./findings.js";

const severityPoints = Object.freeze({ low: 10, medium: 20, high: 40 });
const credentialCodes = new Set(["otp_request", "password_request"]);
const hostnameCodes = new Set(["suspicious_domain", "misleading_subdomain"]);
const specificLinkCodes = new Set([
  ...hostnameCodes, "shortened_url", "encoded_url", "ip_address_url", "insecure_protocol",
]);

function mergeWarnings(ruleFindings, aiFindings) {
  const merged = new Map();
  function add(finding, source) {
    const previous = merged.get(finding.code);
    if (!previous) {
      merged.set(finding.code, { ...finding, source });
      return;
    }
    const strongest = severityPoints[finding.severity] > severityPoints[previous.severity] ? finding : previous;
    const attribution = previous.source === source ? source : "both";
    merged.set(finding.code, { ...strongest, source: attribution });
  }

  for (const finding of ruleFindings) add(finding, "rules");
  for (const finding of aiFindings) add(finding, "ai");

  if ([...merged.keys()].some((code) => specificLinkCodes.has(code))) merged.delete("suspicious_link");
  return [...merged.values()];
}

function scoreWarnings(warningSigns) {
  const groups = new Map();
  const hasIp = warningSigns.some(({ code }) => code === "ip_address_url");
  for (const { code, severity } of warningSigns) {
    let group = code;
    if (credentialCodes.has(code)) group = "credential_disclosure";
    if (hostnameCodes.has(code)) group = "hostname_structure";
    if (hasIp && code === "encoded_url") group = "ip_address_url";
    groups.set(group, Math.max(groups.get(group) ?? 0, severityPoints[severity]));
  }

  return [...groups.values()].reduce((sum, points) => sum + points, 0);
}

export function aggregateRiskAssessment({ scanType, ruleResult, aiResult, language }) {
  // Phase 04 has an English rule catalog. Keep an assessment in one language.
  const explanationLanguage = language === DEFAULT_LANGUAGE ? language : DEFAULT_LANGUAGE;
  const candidate = aiResult == null ? null : geminiResultSchema.safeParse(aiResult);
  const ai = candidate?.success && candidate.data.language === explanationLanguage ? candidate.data : null;
  // Use curated descriptions until the provider integration can screen text for sensitive data.
  const aiFindings = ai?.findings.filter(({ code }) => code !== "other")
    .map(({ code, severity }) => makeFinding(code, severity)) ?? [];
  const warningSigns = mergeWarnings(ruleResult.findings, aiFindings);
  const usesAi = warningSigns.some(({ source }) => source !== "rules");
  const hasEvidence = ruleResult.hasSufficientEvidence || warningSigns.length > 0;
  const criticalDisclosure = ruleResult.findings.some(({ code, severity }) =>
    credentialCodes.has(code) && severity === "high"
  );
  const score = scoreWarnings(warningSigns);
  const riskScore = hasEvidence ? Math.min(100, Math.max(score, criticalDisclosure ? 75 : 0)) : null;
  const scamCategory = ruleResult.suggestedCategory !== "unknown" ? ruleResult.suggestedCategory :
    usesAi && ai?.hasSufficientEvidence ? ai.suggestedCategory : "unknown";

  return {
    scanType,
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    scamCategory: riskScore === null ? "unknown" : scamCategory,
    warningSigns,
    language: explanationLanguage,
    analysisMode: usesAi ? "hybrid" : "rule_based",
  };
}
