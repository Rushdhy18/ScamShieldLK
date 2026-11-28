import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { createAuthService } from "../src/services/auth.service.js";
import { createScreenshotAnalyzer } from "../src/services/screenshot.service.js";
import { analysisResponseSchema } from "../src/schemas/analysis.schema.js";
import { generateRecoveryPlan } from "../../client/src/utils/recovery.js";
import { copy } from "../../client/src/locales/en.js";

const password = "Fictional1234";
const account = { name: "Demo User", email: "demo@example.test", password };

describe("demonstration authentication", () => {
  it("registers, validates the session and logs out without storing plaintext passwords", async () => {
    const authService = createAuthService();
    const app = createApp({ authService });
    const agent = request.agent(app);
    const registered = await agent.post("/api/auth/register").send(account).expect(201);
    expect(registered.body.user).toMatchObject({ name: account.name, email: account.email });
    expect(registered.headers["set-cookie"][0]).toMatch(/HttpOnly;.*SameSite=Lax/);
    expect((await agent.get("/api/auth/me").expect(200)).body.user.email).toBe(account.email);
    const stored = authService.inspect(account.email);
    expect(stored.credentials.hash).not.toContain(password);
    expect(JSON.stringify(stored)).not.toContain(password);
    await agent.post("/api/auth/logout").send({}).expect(200);
    expect((await agent.get("/api/auth/me").expect(200)).body.user).toBeNull();
  });

  it("rejects duplicate registration, invalid passwords and cross-site state changes", async () => {
    const app = createApp({ authService: createAuthService() });
    await request(app).post("/api/auth/register").send(account).expect(201);
    await request(app).post("/api/auth/register").send(account).expect(409);
    await request(app).post("/api/auth/login").send({ email: account.email, password: "WrongPassword1" }).expect(401);
    await request(app).post("/api/auth/logout").set("Origin", "https://attacker.invalid").send({}).expect(403);
  });

  it("logs in with a fresh session after successful credential verification", async () => {
    const app = createApp({ authService: createAuthService() });
    await request(app).post("/api/auth/register").send(account).expect(201);
    const response = await request(app).post("/api/auth/login").send({ email: account.email, password }).expect(200);
    expect(response.body.user.email).toBe(account.email);
  });
});

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const geminiResult = {
  extractedText: "Send your OTP [REDACTED].",
  findings: [{ code: "otp_request", severity: "high", title: "Request for a private code", description: "The visible message asks for a one-time code." }],
  suggestedCategory: "phishing", summary: "The screenshot contains a request for a private code.",
  recommendations: [], language: "en", hasSufficientEvidence: true,
};
const env = { GEMINI_ENABLED: "true", GEMINI_API_KEY: "fictional-test-key", GEMINI_MODEL: "gemini-test" };

function screenshotApp(output = JSON.stringify(geminiResult), settings = env) {
  const providerRequest = vi.fn(async () => ({ status: "completed", output_text: output }));
  const screenshotAnalyze = createScreenshotAnalyzer({ env: settings, createClient: () => ({}), request: providerRequest });
  return { app: createApp({ screenshotAnalyze }), providerRequest };
}

describe("screenshot analysis", () => {
  it("validates an inline image, sends one multimodal request and returns the shared response schema", async () => {
    const { app, providerRequest } = screenshotApp();
    const response = await request(app).post("/api/analyze/screenshot").send({
      imageData: png.toString("base64"), mimeType: "image/png", language: "en", confirmed: true,
    }).expect(200);
    const report = analysisResponseSchema.parse(response.body).data;
    expect(report).toMatchObject({ scanType: "screenshot", riskScore: 75, riskLevel: "high", analysisMode: "hybrid" });
    expect(providerRequest).toHaveBeenCalledTimes(1);
    expect(providerRequest.mock.calls[0][1].input[1]).toMatchObject({ type: "image", mime_type: "image/png" });
    expect(providerRequest.mock.calls[0][1].schema.properties.findings).not.toHaveProperty("maxItems");
  });

  it("rejects missing, mismatched, unsupported and oversized images before provider use", async () => {
    const provider = vi.fn(); const app = createApp({ screenshotAnalyze: provider });
    await request(app).post("/api/analyze/screenshot").send({ language: "en", confirmed: true }).expect(400);
    await request(app).post("/api/analyze/screenshot").send({ imageData: png.toString("base64"), mimeType: "image/jpeg", language: "en", confirmed: true }).expect(400);
    await request(app).post("/api/analyze/screenshot").send({ imageData: png.toString("base64"), mimeType: "image/svg+xml", language: "en", confirmed: true }).expect(400);
    const oversized = Buffer.alloc(3 * 1024 * 1024 + 1, 1).toString("base64");
    await request(app).post("/api/analyze/screenshot").send({ imageData: oversized, mimeType: "image/png", language: "en", confirmed: true }).expect(400);
    expect(provider).not.toHaveBeenCalled();
  });

  it.each([["{}", env], ["not json", env], [JSON.stringify(geminiResult), { ...env, GEMINI_ENABLED: "false" }]])(
    "returns an honest unavailable response for invalid output or unavailable Gemini", async (output, settings) => {
      const response = await request(screenshotApp(output, settings).app).post("/api/analyze/screenshot").send({
        imageData: png.toString("base64"), mimeType: "image/png", language: "en", confirmed: true,
      }).expect(503);
      expect(response.body.error.code).toBe("ANALYSIS_UNAVAILABLE");
    });
});

describe("recovery planning", () => {
  it("prioritizes urgent actions and removes duplicates across multiple situations", () => {
    const recovery = structuredClone(copy.recovery);
    recovery.actions.link.push(recovery.actions.message[0]);
    const plan = generateRecoveryPlan(new Set(["message", "link", "password", "banking", "money", "application"]), recovery);
    expect(plan[0].priority).toBe("urgent");
    expect(new Set(plan.map(({ text }) => text)).size).toBe(plan.length);
    expect(plan.some(({ text }) => text.includes("financial institution"))).toBe(true);
    expect(plan.some(({ text }) => text.includes("trusted device"))).toBe(true);
  });
});
