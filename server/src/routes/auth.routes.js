import express from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { createAuthService, AuthError } from "../services/auth.service.js";
import { sendError } from "../middleware/api-error.js";

const SESSION_COOKIE = "scamshield_session";
const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(10).max(128).refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value));
const registerSchema = z.strictObject({ name: z.string().trim().min(2).max(80), email, password });
const loginSchema = z.strictObject({ email, password: z.string().min(1).max(128) });

function cookieValue(req) {
  const pair = req.headers.cookie?.split(";").map((item) => item.trim()).find((item) => item.startsWith(SESSION_COOKIE + "="));
  try { return pair ? decodeURIComponent(pair.slice(SESSION_COOKIE.length + 1)) : ""; } catch { return ""; }
}

function sameOrigin(req, res, next) {
  const site = req.get("sec-fetch-site");
  if (site === "cross-site") return sendError(res, 403, "AUTHENTICATION_FAILED", "Request rejected.");
  const origin = req.get("origin");
  if (origin) {
    try { if (new URL(origin).host !== req.get("host")) return sendError(res, 403, "AUTHENTICATION_FAILED", "Request rejected."); }
    catch { return sendError(res, 403, "AUTHENTICATION_FAILED", "Request rejected."); }
  }
  next();
}

export function createAuthRouter(service = createAuthService()) {
  const router = express.Router();
  const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 12, standardHeaders: "draft-7", legacyHeaders: false,
    validate: { xForwardedForHeader: false }, handler: (_req, res) => sendError(res, 429, "RATE_LIMIT_EXCEEDED", "Too many authentication attempts. Try again later.") });
  const setSession = (req, res, token) => res.cookie(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: req.secure, path: "/", maxAge: service.sessionMaxAge,
  });
  const clearSession = (req, res) => res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: "lax", secure: req.secure, path: "/" });

  router.use((_req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
  router.post("/register", limiter, sameOrigin, express.json({ limit: "16kb" }), async (req, res) => {
    const input = registerSchema.safeParse(req.body);
    if (!input.success) return sendError(res, 400, "VALIDATION_ERROR", "Use a valid name, email and password of at least 10 characters with letters and numbers.");
    try {
      const result = await service.register(input.data); setSession(req, res, result.token);
      return res.status(201).json({ success: true, user: result.user });
    } catch (error) {
      if (error instanceof AuthError && error.code === "EMAIL_EXISTS") return sendError(res, 409, "EMAIL_EXISTS", "An account with that email already exists.");
      if (error instanceof AuthError) return sendError(res, 503, "AUTHENTICATION_FAILED", "Authentication is temporarily unavailable.");
      throw error;
    }
  });
  router.post("/login", limiter, sameOrigin, express.json({ limit: "16kb" }), async (req, res) => {
    const input = loginSchema.safeParse(req.body);
    if (!input.success) return sendError(res, 401, "AUTHENTICATION_FAILED", "Invalid email or password.");
    try {
      const result = await service.login(input.data); setSession(req, res, result.token);
      return res.json({ success: true, user: result.user });
    } catch (error) {
      if (error instanceof AuthError) return sendError(res, 401, "AUTHENTICATION_FAILED", "Invalid email or password.");
      throw error;
    }
  });
  router.get("/me", (req, res) => res.json({ success: true, user: service.current(cookieValue(req)) }));
  router.post("/logout", sameOrigin, (req, res) => {
    service.logout(cookieValue(req)); clearSession(req, res);
    return res.json({ success: true });
  });
  return router;
}
