import express from "express";
import helmet from "helmet";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { handleApiError, notFound } from "./middleware/api-error.js";
import { createAnalysisRouter } from "./routes/analysis.routes.js";
import { createAuthRouter } from "./routes/auth.routes.js";

const DEFAULT_ANALYSIS_LIMIT = 30;
export const defaultClientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));

export function createApp({
  analysisLimit = Number(process.env.ANALYSIS_RATE_LIMIT),
  analyze,
  screenshotAnalyze,
  authService,
  serveClient = process.env.NODE_ENV === "production",
  clientDist = defaultClientDist,
} = {}) {
  const limit = Number.isSafeInteger(analysisLimit) && analysisLimit > 0 ? analysisLimit : DEFAULT_ANALYSIS_LIMIT;
  const entryFile = clientDist + "/index.html";
  if (serveClient && !existsSync(entryFile)) {
    throw new Error("Production frontend build is missing. Run npm run build before npm run start.");
  }
  const app = express();
  app.use(helmet());
  app.use("/api/auth", createAuthRouter(authService));
  app.use("/api/analyze", createAnalysisRouter(limit, analyze, screenshotAnalyze));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "ScamShield LK", version: "0.1.0" });
  });

  app.use("/api", notFound);
  if (serveClient) {
    app.use(express.static(clientDist, { index: false, fallthrough: true }));
    app.get(/.*/, (req, res, next) => {
      if (req.path.includes(".") || !req.accepts("html")) return next();
      return res.sendFile(entryFile);
    });
  }
  app.use(notFound);
  app.use(handleApiError);
  return app;
}

export default createApp({ serveClient: process.env.VERCEL !== "1" && process.env.NODE_ENV === "production" });
