import { DEFAULT_LANGUAGE } from "../constants/analysis.constants.js";
import { geminiResultSchema } from "../schemas/analysis.schema.js";
import { getRiskLevel } from "../utils/risk.utils.js";
import { makeFinding } from "./findings.js";
import { checkEvidence } from "./ai-evidence.js";
import { reportLocale } from "../locales/reports.js";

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
    const strongest = previous.source === source && severityPoints[finding.severity] > severityPoints[previous.severity]
      ? finding : previous;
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

function selectCategory(ruleCategory, ai, accepted, citations) {
  const codes = new Set(accepted.map(({ code }) => code));
  if (!codes.size) return ruleCategory;
  const supports = {
    phishing: ["password_request", "otp_request", "sensitive_information_request"],
    impersonation: ["impersonation"],
    social_engineering: ["social_engineering"],
    malicious_link: ["misleading_subdomain", "suspicious_domain"],
  };
  // A specific offer/identity classification from rules takes precedence. A supported
  // credential request can refine a broader social engineering classification.
  if (ruleCategory !== "unknown" && !(ruleCategory === "social_engineering" && ai.suggestedCategory === "phishing")) {
    return ruleCategory;
  }
  const offerTerms = { fake_job: /\bjob offer\b/i, financial_scam: /\bloan\b/i, lottery_prize: /\bprize\b/i };
  if (codes.has("advance_payment") && offerTerms[ai.suggestedCategory]?.test(citations.get("advance_payment")?.text)) {
    return ai.suggestedCategory;
  }
  return supports[ai.suggestedCategory]?.some((code) => codes.has(code)) ? ai.suggestedCategory : ruleCategory;
}

export function aggregateRiskAssessment({ scanType, ruleResult, aiResult, citations, language }) {
  const candidate = aiResult == null ? null : geminiResultSchema.safeParse(aiResult);
  const ai = candidate?.success && candidate.data.language === language && candidate.data.hasSufficientEvidence
    ? candidate.data : null;
  const ruleCodes = new Set(ruleResult.findings.map(({ code }) => code));
  const aiFindings = [];
  for (const { code, severity } of ai?.findings ?? []) {
    const evidence = checkEvidence(code, citations?.get(code));
    const requiredEvidence = ruleCodes.has(code) ? "rule" : "context";
    if (evidence !== requiredEvidence) continue;
    const finding = makeFinding(code);
    if (severityPoints[severity] < severityPoints[finding.severity]) finding.severity = severity;
    aiFindings.push(finding);
  }
  const warningSigns = mergeWarnings(ruleResult.findings, aiFindings);
  const usesAi = warningSigns.some(({ source }) => source !== "rules");
  const hasEvidence = ruleResult.hasSufficientEvidence || warningSigns.length > 0;
  const criticalDisclosure = ruleResult.findings.some(({ code, severity }) =>
    credentialCodes.has(code) && severity === "high"
  );
  const insecureHttpAddress = scanType === "url" && ruleCodes.has("insecure_protocol");
  const score = scoreWarnings(warningSigns);
  const deterministicFloor = criticalDisclosure || insecureHttpAddress ? 75 : 0;
  const riskScore = hasEvidence ? Math.min(100, Math.max(score, deterministicFloor)) : null;
  const scamCategory = selectCategory(ruleResult.suggestedCategory, ai, aiFindings, citations);

  const actualLanguage = reportLocale(language) === reportLocale("en") && language !== "en" ? "en" : language;
  const localizedWarnings = warningSigns.map((finding) => {
    const wording = reportLocale(actualLanguage).warnings[finding.code];
    return wording ? { ...finding, title: wording[0], description: wording[1] } : finding;
  });
  return {
    scanType,
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    scamCategory: riskScore === null ? "unknown" : scamCategory,
    warningSigns: localizedWarnings,
    language: actualLanguage,
    analysisMode: usesAi ? "hybrid" : "rule_based",
  };
}
