import { randomUUID } from "node:crypto";
import { generateRecommendations } from "../engines/recommendation.engine.js";
import { analysisResponseSchema } from "../schemas/analysis.schema.js";

export function buildAnalysisResponse(assessment) {
  const { scanType, warningSigns, riskLevel } = assessment;
  let summary;
  if (riskLevel === "unknown") summary = "There was too little information for the rules to estimate risk.";
  else if (!warningSigns.length) summary = "The rules found no warning signs in the submitted message.";
  else summary = "The rules found indicators that warrant a closer look. Review the warning signs and verify the request independently.";

  const urlLimitation = scanType === "url" ? " Only the address was analysed. The website was never visited or verified." : "";
  return analysisResponseSchema.parse({
    success: true,
    data: {
      ...assessment,
      scanId: randomUUID(),
      summary,
      recommendations: generateRecommendations(assessment),
      disclaimer: "This assessment uses limited rule indicators. The score is heuristic and cannot establish safety or confirm fraud." + urlLimitation,
      analyzedAt: new Date().toISOString(),
    },
  });
}
