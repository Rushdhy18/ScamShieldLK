import dns from "node:dns";
import { once } from "node:events";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { analysisResponseSchema, apiErrorResponseSchema } from "../src/schemas/analysis.schema.js";

const messagePath = "/api/analyze/message";
const urlPath = "/api/analyze/url";
let app;

beforeEach(() => {
  vi.stubEnv("GEMINI_ENABLED", "false");
  app = createApp({ analysisLimit: 30 });
});
afterEach(() => vi.unstubAllEnvs());

function expectError(response, code) {
  const error = apiErrorResponseSchema.parse(response.body);
  expect(error.error.code).toBe(code);
}

describe("analysis API", () => {
  it("returns a validated message assessment without exposing a submitted credential", async () => {
    const response = await request(app).post(messagePath)
      .send({ message: "Send your password now. Example password value: synthetic-private-value.", language: "si" })
      .expect(200).expect("Cache-Control", "no-store");
    const { data } = analysisResponseSchema.parse(response.body);
    expect(data).toMatchObject({
      scanType: "message", riskScore: 75, riskLevel: "high", scamCategory: "phishing",
      analysisMode: "rule_based", language: "si",
      warningSigns: [{ code: "password_request", source: "rules" }],
    });
    expect(data.recommendations.length).toBeGreaterThan(0);
    expect(response.text).not.toContain("synthetic-private-value");
  });

  it("analyses URL syntax without an external fetch or DNS lookup", async () => {
    // Bind before installing the guards. Supertest's own loopback listen can use DNS lookup.
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const local = request("http://127.0.0.1:" + server.address().port);
    const block = () => { throw new Error("External network access is prohibited in this test."); };
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(block);
    const lookupSpy = vi.spyOn(dns, "lookup").mockImplementation(block);
    const resolveSpy = vi.spyOn(dns, "resolve").mockImplementation(block);
    try {
      const response = await local.post(urlPath)
        .send({ url: "http://192.0.2.44/a?secret=synthetic-query-value" }).expect(200);
      const { data } = analysisResponseSchema.parse(response.body);
      expect(data).toMatchObject({ scanType: "url", riskScore: 75, riskLevel: "high", analysisMode: "rule_based" });
      expect(data.warningSigns).toMatchObject([
        { code: "insecure_protocol", source: "rules" }, { code: "ip_address_url", source: "rules" },
      ]);
      expect(data.disclaimer).toContain("never visited or verified");
      expect(response.text).not.toContain("synthetic-query-value");
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(lookupSpy).not.toHaveBeenCalled();
      expect(resolveSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
      lookupSpy.mockRestore();
      resolveSpy.mockRestore();
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("returns a low observed risk for a normal-looking valid HTTPS URL", async () => {
    const response = await request(app).post(urlPath).send({ url: "https://example.org/" }).expect(200);
    expect(analysisResponseSchema.parse(response.body).data)
      .toMatchObject({ riskScore: 0, riskLevel: "low", scamCategory: "unknown", warningSigns: [] });
  });

  it("supports the full schema length even with escaped Unicode JSON", async () => {
    const escaped = "\\u0d85".repeat(5000);
    const response = await request(app).post(messagePath).type("json")
      .send('{"message":"' + escaped + '","language":"si"}').expect(200);
    expect(analysisResponseSchema.parse(response.body).data)
      .toMatchObject({ language: "si", riskLevel: "unknown" });
  });

  it.each([
    [messagePath, { message: "  " }, "VALIDATION_ERROR"],
    [messagePath, { message: "x".repeat(5001) }, "VALIDATION_ERROR"],
    [messagePath, { message: "Hello", language: "unknown" }, "VALIDATION_ERROR"],
    [messagePath, { message: "Hello", unexpected: "synthetic-extra-value" }, "VALIDATION_ERROR"],
    [urlPath, { url: "file:///example" }, "INVALID_URL"],
    [urlPath, { url: "https://example:synthetic-private-value@example.org" }, "INVALID_URL"],
    [urlPath, { url: "https://[invalid" }, "INVALID_URL"],
    [urlPath, { url: "https://example.org", language: "fr" }, "VALIDATION_ERROR"],
  ])("returns a safe error for invalid %s requests", async (path, input, code) => {
    const response = await request(app).post(path).send(input).expect(400);
    expectError(response, code);
    expect(response.text).not.toMatch(/synthetic-|stack/i);
  });

  it("rejects a missing body and malformed JSON", async () => {
    expectError(await request(app).post(messagePath).expect(400), "VALIDATION_ERROR");
    const malformed = await request(app).post(messagePath).type("json")
      .send('{"message":"synthetic-malformed-value"').expect(400);
    expectError(malformed, "VALIDATION_ERROR");
    expect(malformed.text).not.toContain("synthetic-malformed-value");
  });

  it("rejects a body above 64 KiB before analysis", async () => {
    const response = await request(app).post(messagePath).send({ message: "x".repeat(65536) }).expect(413);
    expectError(response, "PAYLOAD_TOO_LARGE");
  });

  it("shares a quota between scan types, ignores forwarded IP claims and leaves health available", async () => {
    const limited = createApp({ analysisLimit: 2 });
    await request(limited).post(messagePath).send({ message: "Example text." }).expect(200);
    await request(limited).post(urlPath).send({ url: "https://example.org" }).expect(200);
    const blocked = await request(limited).post(messagePath).set("X-Forwarded-For", "192.0.2.32")
      .send({ message: "Example text." }).expect(429);
    expectError(blocked, "RATE_LIMIT_EXCEEDED");
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);
    const health = await request(limited).get("/api/health").expect(200);
    expect(health.body.status).toBe("ok");
    expectError(await request(limited).post("/api/analyze/missing").expect(404), "NOT_FOUND");
  });
});
