import { randomUUID } from "node:crypto";
import { generateRecommendations } from "../engines/recommendation.engine.js";
import { analysisResponseSchema } from "../schemas/analysis.schema.js";
import { reportLocale } from "../locales/reports.js";

export function buildAnalysisResponse(assessment, suggestions = []) {
  const { scanType, warningSigns, riskLevel } = assessment;
  const hybrid = assessment.analysisMode === "hybrid";
  const copy = reportLocale(assessment.language).summary;
  let summary;
  if (riskLevel === "unknown") summary = copy.unknown;
  else if (!warningSigns.length) summary = copy.clear;
  else summary = copy.signs(assessment.analysisMode, warningSigns.length, riskLevel);

  const urlLimitation = scanType === "url" ? copy.url : scanType === "screenshot" ? (copy.screenshot ?? "") : "";
  return analysisResponseSchema.parse({
    success: true,
    data: {
      ...assessment,
      scanId: randomUUID(),
      summary,
      recommendations: generateRecommendations(assessment, hybrid ? suggestions : []),
      disclaimer: copy.disclaimer + urlLimitation,
      analyzedAt: new Date().toISOString(),
    },
  });
}
