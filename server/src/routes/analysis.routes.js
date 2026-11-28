import express from "express";
import { rateLimit } from "express-rate-limit";
import { API_ERROR_CODES } from "../constants/analysis.constants.js";
import { analysisHandlers } from "../controllers/analysis.controller.js";
import { sendError } from "../middleware/api-error.js";

const bodyParser = express.json({ limit: "64kb" });

export function createAnalysisRouter(limit, analyze, screenshotAnalyze) {
  const router = express.Router();
  const { analyzeMessage, analyzeUrl, analyzeScreenshot } = analysisHandlers(analyze, screenshotAnalyze);
  const limiter = rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    // Use the peer address. Forwarded addresses are untrusted in this setup.
    validate: { xForwardedForHeader: false },
    handler: (_req, res) =>
      sendError(res, 429, API_ERROR_CODES.RATE_LIMIT_EXCEEDED, "Too many analysis requests. Try again shortly."),
  });
  const screenshotLimiter = rateLimit({
    windowMs: 60_000,
    limit: Math.min(5, limit),
    standardHeaders: "draft-7",
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
    handler: (_req, res) =>
      sendError(res, 429, API_ERROR_CODES.RATE_LIMIT_EXCEEDED, "Too many screenshot requests. Try again shortly."),
  });

  router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  router.post("/message", limiter, bodyParser, analyzeMessage);
  router.post("/url", limiter, bodyParser, analyzeUrl);
  router.post("/screenshot", screenshotLimiter, express.json({ limit: "4200kb" }), analyzeScreenshot);
  return router;
}
