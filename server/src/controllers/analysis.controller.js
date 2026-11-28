import { API_ERROR_CODES } from "../constants/analysis.constants.js";
import { analyzeMessageRules } from "../engines/message.engine.js";
import { analyzeUrlRules } from "../engines/url.engine.js";
import { aggregateRiskAssessment } from "../engines/risk.engine.js";
import { sendError } from "../middleware/api-error.js";
import { messageAnalysisRequestSchema, urlAnalysisRequestSchema } from "../schemas/analysis.schema.js";
import { buildAnalysisResponse } from "../utils/analysis-response.js";

function analysisHandler(scanType, schema, analyze) {
  return (req, res) => {
    const input = schema.safeParse(req.body);
    if (!input.success) {
      if (scanType === "url" && typeof req.body?.url === "string" &&
          input.error.issues.every(({ path }) => path[0] === "url")) {
        return sendError(res, 400, API_ERROR_CODES.INVALID_URL, "Please provide a valid HTTP or HTTPS URL.");
      }
      return sendError(res, 400, API_ERROR_CODES.VALIDATION_ERROR, "Please provide a valid request.");
    }

    const ruleResult = analyze(input.data[scanType]);
    const assessment = aggregateRiskAssessment({ scanType, ruleResult, language: input.data.language });
    return res.status(200).json(buildAnalysisResponse(assessment));
  };
}

export const analyzeMessage = analysisHandler("message", messageAnalysisRequestSchema, analyzeMessageRules);
export const analyzeUrl = analysisHandler("url", urlAnalysisRequestSchema, analyzeUrlRules);
