import { describe, expect, it } from "vitest";
import { copy as en, categoryLabels, riskLabels } from "../../client/src/locales/en.js";
import { copy as si } from "../../client/src/locales/si.js";
import { copy as ta } from "../../client/src/locales/ta.js";
import { getCopy, translate } from "../../client/src/locales/index.js";
import { WARNING_CODES } from "../src/constants/analysis.constants.js";
import { reports } from "../src/locales/reports.js";
import { analyzeMessageRules } from "../src/engines/message.engine.js";
import { aggregateRiskAssessment } from "../src/engines/risk.engine.js";
import { buildAnalysisResponse } from "../src/utils/analysis-response.js";

function shape(value) {
  if (typeof value === "function") return "function";
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  return typeof value;
}

describe("localization", () => {
  it.each([["si", si], ["ta", ta]])("covers all core %s interface keys", (_language, dictionary) => {
    expect(shape(dictionary)).toEqual(shape(en));
    expect(Object.keys(dictionary.riskLabels)).toEqual(Object.keys(riskLabels));
    expect(Object.keys(dictionary.categoryLabels)).toEqual(Object.keys(categoryLabels));
  });
  it("falls back for unsupported languages and missing keys", () => {
    expect(getCopy("unsupported")).toBe(en);
    expect(translate("ta", "scannerText.heading")).toBe(ta.scannerText.heading);
    expect(translate("ta", "missing.key")).toBe("missing.key");
  });
  it.each(["en", "si", "ta"])("provides complete %s deterministic reports at the same score", (language) => {
    const catalog = reports[language];
    for (const code of WARNING_CODES.filter((code) => code !== "other")) {
      expect(catalog.warnings[code] ?? (language === "en" ? true : null)).toBeTruthy();
    }
    expect(Object.keys(catalog.advice)).toEqual(Object.keys(reports.en.advice));
    const ruleResult = analyzeMessageRules("Send your OTP.");
    const assessment = aggregateRiskAssessment({ scanType: "message", ruleResult, language });
    const report = buildAnalysisResponse(assessment).data;
    expect(report).toMatchObject({ language, riskScore: 75, riskLevel: "high", analysisMode: "rule_based" });
    expect(report.recommendations[0]).toBe(catalog.advice.secrets);
    if (language !== "en") expect(report.warningSigns[0].title).not.toBe(ruleResult.findings[0].title);
  });
});
