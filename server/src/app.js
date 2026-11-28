import express from "express";
import helmet from "helmet";
import { handleApiError, notFound } from "./middleware/api-error.js";
import { createAnalysisRouter } from "./routes/analysis.routes.js";

const DEFAULT_ANALYSIS_LIMIT = 30;

export function createApp({ analysisLimit = Number(process.env.ANALYSIS_RATE_LIMIT), analyze } = {}) {
  const limit = Number.isSafeInteger(analysisLimit) && analysisLimit > 0 ? analysisLimit : DEFAULT_ANALYSIS_LIMIT;
  const app = express();
  app.use(helmet());
  app.use("/api/analyze", createAnalysisRouter(limit, analyze));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "ScamShield LK", version: "0.1.0" });
  });

  app.use(notFound);
  app.use(handleApiError);
  return app;
}

export default createApp();
