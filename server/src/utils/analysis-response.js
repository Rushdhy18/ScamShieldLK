import { randomUUID } from "node:crypto";
import { generateRecommendations } from "../engines/recommendation.engine.js";
import { analysisResponseSchema } from "../schemas/analysis.schema.js";

export function buildAnalysisResponse(assessment, suggestions = []) {
  const { scanType, warningSigns, riskLevel } = assessment;
  const hybrid = assessment.analysisMode === "hybrid";
  let summary;
  if (riskLevel === "unknown") summary = "There was too little information for the rules to estimate risk.";
  else if (!warningSigns.length) summary = "The rules found no warning signs in the submitted message.";
  else summary = (hybrid ? "Local checks and AI-assisted analysis" : "Local checks") +
    " identified " + warningSigns.length + (warningSigns.length === 1 ? " warning sign" : " warning signs") +
    ". The heuristic risk level is " + riskLevel + ". Verify the request independently.";

  const urlLimitation = scanType === "url" ? " Only the address was analysed. The website was never visited or verified." : "";
  return analysisResponseSchema.parse({
    success: true,
    data: {
      ...assessment,
      scanId: randomUUID(),
      summary,
      recommendations: generateRecommendations(assessment, hybrid ? suggestions : []),
      disclaimer: "The score is a heuristic risk indicator. It cannot establish safety, measure the probability of fraud or confirm fraud." + urlLimitation,
      analyzedAt: new Date().toISOString(),
    },
  });
}
