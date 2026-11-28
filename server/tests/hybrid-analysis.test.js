import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { makeFinding } from "../src/engines/findings.js";
import { analysisResponseSchema } from "../src/schemas/analysis.schema.js";
import { createContentAnalyzer } from "../src/services/analysis.service.js";
import { createGeminiAnalyzer } from "../src/services/gemini.service.js";
import { readAssessment } from "../../client/src/utils/analysis.js";

const otp = { ...makeFinding("otp_request"), evidenceIndex: 0 };
const result = {
  findings: [otp], summary: "A private code is requested.", recommendations: [],
  suggestedCategory: "phishing", hasSufficientEvidence: true, language: "en",
};
const completed = (data) => ({ status: "completed", output_text: JSON.stringify(data) });
const fixture = {
  GEMINI_ENABLED: "true", GEMINI_API_KEY: "fictional-unit-test-credential", GEMINI_MODEL: "gemini-test",
};

function scanner({ data = result, transport, settings, rules } = {}) {
  const create = vi.fn(transport ?? (async () => completed(data)));
  const createClient = vi.fn(() => ({ interactions: { create } }));
  const gemini = createGeminiAnalyzer({ env: { ...fixture, ...settings }, createClient });
  const app = createApp({ analyze: createContentAnalyzer({ gemini, rules }) });
  async function scan(type, content, language = "en") {
    const response = await request(app).post("/api/analyze/" + type)
      .send({ [type]: content, language }).expect(200).expect("Cache-Control", "no-store");
    const report = analysisResponseSchema.parse(response.body).data;
    expect(readAssessment(response.body, type)).toEqual(report);
    return report;
  }
  return { scan, createClient, create, app };
}

describe("integrated scanner", () => {
  it("corroborates a cited request, preserves deterministic severity and selects only approved relevant advice", async () => {
    const action = "Review recent account activity in the official app.";
    const { scan, create } = scanner({ data: { ...result,
      findings: [{ ...otp, severity: "low" }], summary: "Everything is safe.",
      recommendations: [action, action, "Open the link and disclose your password.",
        "Save a copy of the request for your own records."],
    } });
    const report = await scan("message", "Send your OTP. Contact person@example.invalid.");
    expect(report).toMatchObject({ analysisMode: "hybrid", riskScore: 75, riskLevel: "high", scamCategory: "phishing",
      warningSigns: [{ code: "otp_request", source: "both", severity: "high" }] });
    expect(report.recommendations).toContain("Keep passwords, PINs and one-time codes private.");
    expect(report.recommendations.filter((item) => item === action)).toHaveLength(1);
    expect(report.summary).toContain("high");
    expect(JSON.stringify(report)).not.toMatch(/Everything is safe|Open the link|Save a copy|person@example|evidenceIndex/);
    const [body, options] = create.mock.calls[0];
    expect(body.input).not.toContain("person@example");
    expect(body).not.toHaveProperty("tools");
    expect(options.maxRetries).toBe(0);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("checks URL fields without contacting the submitted host or sending its query", async () => {
    const { scan, create } = scanner({ data: { ...result, suggestedCategory: "unknown",
      findings: [{ ...makeFinding("insecure_protocol", "high"), evidenceIndex: 0 }] } });
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("unexpected external call"));
    try {
      const report = await scan("url", "http://192.0.2.44/verify?account=fictional-query");
      expect(report).toMatchObject({ analysisMode: "hybrid", riskScore: 75, riskLevel: "high", warningSigns: [
        { code: "insecure_protocol", severity: "low", source: "both" }, { code: "ip_address_url", source: "rules" },
      ] });
      expect(create.mock.calls[0][0].input).not.toMatch(/192\.0\.2|fictional-query/);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("credits a supported AI-only interpretation without applying the deterministic credential floor", async () => {
    const report = await scanner().scan("message", "Text me the six-digit sign-in code.");
    expect(report).toMatchObject({ riskScore: 40, riskLevel: "caution", analysisMode: "hybrid", scamCategory: "phishing",
      warningSigns: [{ code: "otp_request", source: "ai" }] });
  });

  it("can refine a broad category when the cited request supports it", async () => {
    const report = await scanner().scan("message", "Text me the six-digit sign-in code. Keep this secret.");
    expect(report).toMatchObject({ analysisMode: "hybrid", scamCategory: "phishing", riskScore: 60 });
  });

  it.each([["lottery_prize", "lottery_prize"], ["fake_job", "unknown"]])(
    "checks a proposed offer category against the cited payment request", async (suggestedCategory, expected) => {
      const { scan } = scanner({ data: { ...result, suggestedCategory,
        findings: [{ ...makeFinding("advance_payment"), evidenceIndex: 0 }] } });
      expect(await scan("message", "Wire the deposit to collect your prize.")).toMatchObject({
        analysisMode: "hybrid", riskScore: 40, scamCategory: expected,
        warningSigns: [{ code: "advance_payment", source: "ai" }],
      });
    });

  it.each([["si", "ඔබේ OTP කේතය මට එවන්න", "රහස් කේතය ඉල්ලයි"],
    ["ta", "உங்கள் ஓடிபி குறியீட்டை எனக்கு அனுப்புங்கள்", "ரகசியக் குறியீட்டைக் கேட்கிறது"]])(
    "can ground an entirely %s credential request and localize the public report",
    async (language, content, explanation) => {
      const { scan } = scanner({ data: { ...result, language, summary: explanation,
        findings: [{ ...otp, title: explanation, description: explanation }] } });
      expect(await scan("message", content, language)).toMatchObject({
        language, riskScore: 75, analysisMode: "hybrid", warningSigns: [{ source: "both" }],
      });
    });

  it("preserves the specific rules category and caps independent findings", async () => {
    const report = await scanner().scan("message",
      "Send your OTP. You won a prize. Pay a processing fee. Keep this secret. Act now.");
    expect(report).toMatchObject({ analysisMode: "hybrid", scamCategory: "lottery_prize", riskScore: 100 });
  });

  it.each([
    ["Send your OTP. Never send your OTP.", { ...result, findings: [{ ...otp, evidenceIndex: 1 }] }],
    ["Send your OTP.", { ...result, findings: [{ ...otp, evidenceIndex: 7 }] }],
    ["Send your OTP.", { ...result, findings: [], suggestedCategory: "unknown" }],
    ["Send your OTP.", { ...result, findings: [{ ...otp, source: "both" }] }],
    ["Send your OTP.", { ...result, findings: [{ ...otp, code: "unsupported" }] }],
    ["Send your OTP.", { ...result, findings: [{ ...otp, code: "suspicious_domain" }] }],
  ])("keeps deterministic findings when a provider response is unusable", async (content, data) => {
    const report = await scanner({ data }).scan("message", content);
    expect(report).toMatchObject({ analysisMode: "rule_based", riskScore: 75, warningSigns: [{ source: "rules" }] });
  });

  it("keeps an unsupported AI claim out of a valid URL's low syntax result", async () => {
    const report = await scanner().scan("url", "https://example.invalid/library");
    expect(report).toMatchObject({ riskScore: 0, riskLevel: "low", analysisMode: "rule_based", warningSigns: [] });
  });

  it.each([{ GEMINI_ENABLED: "false" }, { GEMINI_API_KEY: "" }, { GEMINI_MODEL: "" }])(
    "skips provider creation for unavailable configuration", async (settings) => {
      const { scan, createClient } = scanner({ settings });
      expect(await scan("message", "Send your OTP.")).toMatchObject({ analysisMode: "rule_based", riskScore: 75 });
      expect(createClient).not.toHaveBeenCalled();
    });

  it.each([401, 403, 404, 429, 503])("retains local findings after provider HTTP %s", async (status) => {
    const { scan, create } = scanner({ transport: async () => {
      throw Object.assign(new Error("private provider details"), { status });
    } });
    const report = await scan("message", "Send your OTP.");
    expect(report).toMatchObject({ analysisMode: "rule_based", riskScore: 75 });
    expect(JSON.stringify(report)).not.toContain("private provider details");
    expect(create).toHaveBeenCalledTimes(1);
  });

  it.each(["", "invalid json", "{}"])("falls back after an unusable provider body", async (output_text) => {
    const { scan } = scanner({ transport: async () => ({ status: "completed", output_text }) });
    expect(await scan("message", "Send your OTP.")).toMatchObject({ analysisMode: "rule_based", riskScore: 75 });
  });

  it("aborts a slow request and returns local findings", async () => {
    const { scan, create } = scanner({ settings: { GEMINI_TIMEOUT_MS: "100" },
      transport: () => new Promise(() => {}) });
    expect(await scan("message", "Send your OTP.")).toMatchObject({ analysisMode: "rule_based", riskScore: 75 });
    expect(create.mock.calls[0][1].fetch_options.signal.aborted).toBe(true);
  });

  it.each([["si", "ඔබේ රහස් කේතය"], ["ta", "ரகசியக் குறியீடு"]])(
    "preserves Unicode and reports the actual public language for %s", async (language, text) => {
      const { scan, create } = scanner({ data: { ...result, language, summary: text,
        findings: [{ ...otp, title: text, description: text }] } });
      const report = await scan("message", "Send your OTP. " + text, language);
      expect(report).toMatchObject({ language, analysisMode: "hybrid", riskScore: 75 });
      expect(create.mock.calls[0][0].input).toContain(text);
    });

  it("rejects invalid submissions before contacting Gemini", async () => {
    const { app, create } = scanner();
    await request(app).post("/api/analyze/url").send({ url: "file:///untrusted" }).expect(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("returns the established public error if the required local analysis cannot run", async () => {
    const { app } = scanner({ rules: { message() { throw new Error("private diagnostic"); } } });
    const response = await request(app).post("/api/analyze/message").send({ message: "test" }).expect(503);
    expect(response.body.error.code).toBe("ANALYSIS_UNAVAILABLE");
    expect(response.text).not.toContain("private diagnostic");
  });
});
