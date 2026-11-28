import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";

describe("foundation API", () => {
  it("serves the health contract as JSON", async () => {
    const response = await request(app).get("/api/health").expect(200).expect("Content-Type", /json/);
    expect(response.body).toEqual({ status: "ok", service: "ScamShield LK", version: "0.1.0" });
  });

  it("returns a generic JSON error for unknown routes", async () => {
    const response = await request(app).get("/api/missing").expect(404);
    expect(response.body).toEqual({
      success: false,
      error: { code: "NOT_FOUND", message: "Route not found." },
    });
  });

  it("keeps parser details, submitted values and stack traces out of errors", async () => {
    const response = await request(app).post("/api/health")
      .type("json").send('{"synthetic-private-marker":').expect(400);
    expect(response.body).toEqual({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Please provide a valid request." },
    });
  });

  it("limits JSON body size", async () => {
    const response = await request(app).post("/api/health")
      .send({ text: "x".repeat(16384) }).expect(413);
    expect(response.body).toEqual({
      success: false,
      error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." },
    });
  });
});
