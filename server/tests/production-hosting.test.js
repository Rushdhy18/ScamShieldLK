import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";

let clientDist;
let app;
beforeAll(async () => {
  clientDist = await mkdtemp(join(tmpdir(), "scamshield-production-"));
  await mkdir(join(clientDist, "assets"));
  await writeFile(join(clientDist, "index.html"), "<!doctype html><title>ScamShield LK</title><main id=\"root\"></main>");
  await writeFile(join(clientDist, "assets", "app.js"), "globalThis.__SCAMSHIELD_ASSET__=true;");
  app = createApp({ serveClient: true, clientDist });
});
afterAll(() => rmSync(clientDist, { recursive: true, force: true }));

describe("production static hosting", () => {
  it("serves the entry page, static assets and browser navigation with security headers", async () => {
    const entry = await request(app).get("/").expect(200).expect("Content-Type", /html/);
    expect(entry.text).toContain("ScamShield LK");
    expect(entry.headers["content-security-policy"]).toContain("default-src 'self'");
    await request(app).get("/assets/app.js").expect(200).expect("Content-Type", /javascript/);
    await request(app).get("/scanner/history").set("Accept", "text/html").expect(200).expect("Content-Type", /html/);
  });

  it("does not disguise missing assets, environment files or non-GET requests as the frontend", async () => {
    await request(app).get("/assets/missing.js").expect(404).expect("Content-Type", /json/);
    await request(app).get("/server/.env").expect(404).expect("Content-Type", /json/);
    await request(app).post("/scanner/history").expect(404).expect("Content-Type", /json/);
  });

  it("keeps APIs ahead of the browser fallback", async () => {
    await request(app).get("/api/health").expect(200).expect("Content-Type", /json/);
    await request(app).get("/api/unknown").set("Accept", "text/html").expect(404).expect("Content-Type", /json/);
    const scan = await request(app).post("/api/analyze/message")
      .send({ message: "Send your OTP.", language: "en" }).expect(200).expect("Content-Type", /json/);
    expect(scan.body.data).toMatchObject({ riskScore: 75, analysisMode: "rule_based" });
  });

  it("fails clearly when the configured frontend build is absent", () => {
    expect(() => createApp({ serveClient: true, clientDist: join(clientDist, "absent") }))
      .toThrow(/frontend build is missing/i);
  });
});
