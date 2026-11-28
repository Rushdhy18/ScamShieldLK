import { describe, expect, it } from "vitest";
import { makeFinding } from "../src/engines/findings.js";
import { analyzeMessageRules } from "../src/engines/message.engine.js";
import { aggregateRiskAssessment } from "../src/engines/risk.engine.js";
import { generateRecommendations } from "../src/engines/recommendation.engine.js";
import { reportLocale } from "../src/locales/reports.js";

const score = (...findings) => aggregateRiskAssessment({
  scanType: "message",
  ruleResult: { findings, suggestedCategory: "unknown", hasSufficientEvidence: true },
  language: "en",
});

describe("risk aggregation", () => {
  it.each([
    ["low", 10, "low"], ["medium", 20, "low"], ["high", 40, "caution"],
  ])("weights %s severity", (severity, riskScore, riskLevel) => {
    expect(score(makeFinding("urgency", severity))).toMatchObject({ riskScore, riskLevel, analysisMode: "rule_based" });
  });

  it("keeps the strongest duplicate and does not count a broad link code twice", () => {
    const result = score(makeFinding("encoded_url", "low"), makeFinding("encoded_url", "high"),
      makeFinding("suspicious_link"));
    expect(result.riskScore).toBe(40);
    expect(result.warningSigns).toMatchObject([{ code: "encoded_url", severity: "high", source: "rules" }]);
  });

  it("counts overlapping address signals once while keeping their explanations", () => {
    const result = score(makeFinding("ip_address_url"), makeFinding("encoded_url"), makeFinding("insecure_protocol"));
    expect(result.riskScore).toBe(30);
    expect(result.warningSigns).toHaveLength(3);
  });

  it("caps independent findings at 100 and maps intermediate scores", () => {
    const findings = [makeFinding("advance_payment"), makeFinding("unrealistic_reward"),
      makeFinding("social_engineering"), makeFinding("impersonation"), makeFinding("shortened_url")];
    expect(score(...findings.slice(0, 2))).toMatchObject({ riskScore: 60, riskLevel: "elevated" });
    expect(score(...findings)).toMatchObject({ riskScore: 100, riskLevel: "high" });
  });

  it("floors explicit deterministic credential requests at 75 and avoids counting OTP and password twice", () => {
    const ruleResult = analyzeMessageRules("Send your OTP. Send your password.");
    const input = { scanType: "message", ruleResult, language: "en" };
    const result = aggregateRiskAssessment(input);
    expect(result).toMatchObject({ riskScore: 75, riskLevel: "high" });
    expect(aggregateRiskAssessment(input)).toEqual(result);
  });

  it("floors an insecure HTTP URL at high risk", () => {
    const ruleResult = {
      findings: [makeFinding("insecure_protocol")],
      suggestedCategory: "unknown",
      hasSufficientEvidence: true,
    };
    expect(aggregateRiskAssessment({ scanType: "url", ruleResult, language: "en" }))
      .toMatchObject({ riskScore: 75, riskLevel: "high" });
  });

  it("distinguishes insufficient input from benign observed text and localizes the report", () => {
    const assessMessage = (message) => aggregateRiskAssessment({
      scanType: "message", ruleResult: analyzeMessageRules(message), language: "si",
    });
    expect(assessMessage("OK")).toMatchObject({ riskScore: null, riskLevel: "unknown", language: "si" });
    expect(assessMessage("Do not send your OTP.")).toMatchObject({ riskScore: 0, riskLevel: "low" });
  });

  it("does not give an AI-only code the deterministic floor or echo provider prose", () => {
    const aiResult = {
      findings: [{ ...makeFinding("otp_request"), description: "synthetic-private-marker" }], suggestedCategory: "phishing",
      summary: "synthetic-private-marker", recommendations: [], language: "en", hasSufficientEvidence: true,
    };
    const contextual = "Text me the six-digit sign-in code";
    const input = { scanType: "message", ruleResult: analyzeMessageRules(contextual), language: "en", aiResult,
      citations: new Map([["otp_request", { text: contextual }]]) };
    const result = aggregateRiskAssessment(input);
    expect(result).toMatchObject({ riskScore: 40, analysisMode: "hybrid", warningSigns: [{ source: "ai" }] });
    expect(JSON.stringify(result)).not.toContain("synthetic-private-marker");
    expect(aggregateRiskAssessment({ ...input, ruleResult: analyzeMessageRules("Send your OTP."),
      citations: new Map([["otp_request", { text: "Send your OTP" }]]) }))
      .toMatchObject({ riskScore: 75, warningSigns: [{ source: "both" }] });
    expect(aggregateRiskAssessment({ ...input, ruleResult: analyzeMessageRules("OK"), aiResult: { findings: [{}] } }))
      .toMatchObject({ riskScore: null, analysisMode: "rule_based" });
  });
});

describe("recommendations", () => {
  it("offers targeted, distinct actions without repeating sensitive finding text", () => {
    const assessment = score({ ...makeFinding("otp_request"), title: "synthetic-private-marker" },
      makeFinding("advance_payment"), makeFinding("impersonation"), makeFinding("shortened_url"));
    const advice = generateRecommendations(assessment);
    expect(advice).toHaveLength(new Set(advice).size);
    expect(advice.join(" ")).toMatch(/Keep passwords.*sending money.*financial institution.*unopened/);
    expect(advice.join(" ")).not.toMatch(/synthetic-private-marker|guaranteed safe/i);
  });

  it("suggests independent verification when no score can be assigned", () => {
    const advice = generateRecommendations({ scanType: "url", riskLevel: "unknown", warningSigns: [] });
    expect(advice).toEqual([expect.stringMatching(/too little information.*independently/iu)]);
  });

  it("only recommends actions tied to the detected problem", () => {
    const cleanUrl = aggregateRiskAssessment({
      scanType: "url", language: "en",
      ruleResult: { findings: [], suggestedCategory: "unknown", hasSufficientEvidence: true },
    });
    expect(generateRecommendations(cleanUrl)).toEqual([reportLocale("en").advice.low]);

    const riskyUrl = aggregateRiskAssessment({
      scanType: "url", language: "en",
      ruleResult: { findings: [makeFinding("insecure_protocol"), makeFinding("ip_address_url")],
        suggestedCategory: "unknown", hasSufficientEvidence: true },
    });
    expect(generateRecommendations(riskyUrl)).toEqual([reportLocale("en").advice.link]);
  });
});
