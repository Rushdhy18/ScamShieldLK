import { describe, expect, it } from "vitest";
import {
  analysisResponseSchema,
  apiErrorResponseSchema,
  geminiResultSchema,
  messageAnalysisRequestSchema,
  urlAnalysisRequestSchema,
} from "../src/schemas/analysis.schema.js";
import { getRiskLevel } from "../src/utils/risk.utils.js";

describe("message requests", () => {
  it("trims the message and defaults the language to English", () => {
    expect(messageAnalysisRequestSchema.parse({ message: "  Example notice.  " }))
      .toEqual({ message: "Example notice.", language: "en" });
  });

  it.each(["si", "ta"])("accepts language %s", (language) => {
    expect(messageAnalysisRequestSchema.parse({ message: "Example notice.", language }).language)
      .toBe(language);
  });

  it.each([
    ["missing", {}],
    ["empty", { message: "" }],
    ["whitespace only", { message: " \t\n " }],
    ["too long", { message: "x".repeat(5001) }],
    ["unsupported language", { message: "Example notice.", language: "fr" }],
    ["unexpected field", { message: "Example notice.", extra: true }],
  ])("rejects %s input", (_label, body) => {
    expect(messageAnalysisRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("URL requests", () => {
  it.each(["https://example.com/info", "http://example.org/info"])("accepts %s", (url) => {
    expect(urlAnalysisRequestSchema.parse({ url: `  ${url}  ` })).toEqual({ url, language: "en" });
  });

  it.each([
    ["malformed host", "https://[not-an-ip]"],
    ["relative", "/info"],
    ["missing authority", "https:///example.com"],
    ["JavaScript protocol", "javascript:void(0)"],
    ["file protocol", "file:///example.txt"],
    ["data protocol", "data:text/plain,example"],
    ["other protocol", "ftp://example.com"],
    ["username and password", "https://example:placeholder@example.com"],
    ["username only", "https://example@example.com"],
    ["empty userinfo", "https://@example.com"],
    ["too long", `https://example.com/${"x".repeat(2048)}`],
  ])("rejects %s URLs", (_label, url) => {
    expect(urlAnalysisRequestSchema.safeParse({ url }).success).toBe(false);
  });

  it("rejects unexpected fields", () => {
    expect(urlAnalysisRequestSchema.safeParse({ url: "https://example.com", extra: true }).success)
      .toBe(false);
  });
});

const finding = {
  code: "insecure_protocol",
  title: "Unencrypted scheme",
  description: "The example URL uses HTTP.",
  severity: "low",
};

const analysisData = {
  scanId: "scan_example",
  scanType: "url",
  riskScore: 10,
  riskLevel: "low",
  scamCategory: "unknown",
  summary: "The submitted example URL uses HTTP.",
  warningSigns: [{ ...finding, source: "rules" }],
  recommendations: ["Use a trusted HTTPS address."],
  language: "en",
  analysisMode: "rule_based",
  disclaimer: "This heuristic assessment cannot guarantee safety.",
  analyzedAt: "2026-11-28T05:30:00Z",
};

const parseAnalysis = (data) => analysisResponseSchema.safeParse({
  success: true,
  data: { ...analysisData, ...data },
});

describe("analysis responses", () => {
  it("accepts the standard success envelope", () => {
    expect(parseAnalysis({}).success).toBe(true);
  });

  it("accepts unknown risk with a null score", () => {
    expect(parseAnalysis({ riskScore: null, riskLevel: "unknown" }).success).toBe(true);
  });

  it.each([
    ["invalid score", { riskScore: 101 }],
    ["wrong level for score", { riskScore: 80, riskLevel: "caution" }],
    ["unknown with numeric score", { riskScore: 0, riskLevel: "unknown" }],
    ["null with known level", { riskScore: null, riskLevel: "low" }],
    ["invalid date", { analyzedAt: "2026-02-30T12:00:00Z" }],
    ["too many recommendations", { recommendations: Array(11).fill("Use a trusted address.") }],
    ["unexpected evidence", { warningSigns: [{ ...finding, source: "rules", evidence: "sample" }] }],
  ])("rejects %s", (_label, data) => {
    expect(parseAnalysis(data).success).toBe(false);
  });
});

describe("Gemini results", () => {
  const result = {
    findings: [finding],
    suggestedCategory: "unknown",
    summary: "Example explanation.",
    recommendations: ["Use a trusted address."],
    language: "en",
    hasSufficientEvidence: true,
  };

  it("accepts structured AI findings", () => {
    expect(geminiResultSchema.safeParse(result).success).toBe(true);
  });

  it.each([
    ["non-array findings", { findings: "example" }],
    ["missing evidence status", { hasSufficientEvidence: undefined }],
    ["invalid finding code", { findings: [{ ...finding, code: "unrecognized" }] }],
    ["provider source attribution", { findings: [{ ...finding, source: "rules" }] }],
    ["provider risk score", { riskScore: 80 }],
  ])("rejects %s", (_label, fields) => {
    expect(geminiResultSchema.safeParse({ ...result, ...fields }).success).toBe(false);
  });
});

it("accepts the standard error envelope", () => {
  expect(apiErrorResponseSchema.safeParse({
    success: false,
    error: { code: "VALIDATION_ERROR", message: "Please provide a valid message." },
  }).success).toBe(true);
});

describe("risk levels", () => {
  it.each([
    [0, "low"], [24, "low"], [25, "caution"], [30, "caution"], [49, "caution"],
    [50, "elevated"], [74, "elevated"], [75, "high"], [80, "high"], [100, "high"],
    [null, "unknown"],
  ])("maps %s to %s", (score, level) => {
    expect(getRiskLevel(score)).toBe(level);
  });

  it.each([-1, 101, NaN, 25.5, Infinity, "25", undefined, false, {}, []])(
    "rejects invalid score %j",
    (score) => expect(() => getRiskLevel(score)).toThrow(RangeError),
  );
});
