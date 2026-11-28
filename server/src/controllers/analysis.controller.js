import { API_ERROR_CODES } from "../constants/analysis.constants.js";
import { analyzeContent, AnalysisUnavailableError } from "../services/analysis.service.js";
import { sendError } from "../middleware/api-error.js";
import { messageAnalysisRequestSchema, urlAnalysisRequestSchema } from "../schemas/analysis.schema.js";
import { screenshotAnalysisRequestSchema } from "../schemas/analysis.schema.js";
import { decodeScreenshot } from "../utils/image.utils.js";
import { analyzeScreenshot as defaultScreenshotAnalyzer } from "../services/screenshot.service.js";
import { GeminiUnavailableError } from "../services/gemini.service.js";

function analysisHandler(scanType, schema, analyze) {
  return async (req, res) => {
    const input = schema.safeParse(req.body);
    if (!input.success) {
      if (scanType === "url" && typeof req.body?.url === "string" &&
          input.error.issues.every(({ path }) => path[0] === "url")) {
        return sendError(res, 400, API_ERROR_CODES.INVALID_URL, "Please provide a valid HTTP or HTTPS URL.");
      }
      return sendError(res, 400, API_ERROR_CODES.VALIDATION_ERROR, "Please provide a valid request.");
    }

    try {
      const response = await analyze({ scanType, content: input.data[scanType], language: input.data.language });
      return res.status(200).json(response);
    } catch (error) {
      if (error instanceof AnalysisUnavailableError) {
        return sendError(res, 503, API_ERROR_CODES.ANALYSIS_UNAVAILABLE, "Analysis is temporarily unavailable.");
      }
      throw error;
    }
  };
}

export function analysisHandlers(analyze = analyzeContent, screenshotAnalyze = defaultScreenshotAnalyzer) {
  return {
    analyzeMessage: analysisHandler("message", messageAnalysisRequestSchema, analyze),
    analyzeUrl: analysisHandler("url", urlAnalysisRequestSchema, analyze),
    analyzeScreenshot: async (req, res) => {
      const input = screenshotAnalysisRequestSchema.safeParse(req.body);
      if (!input.success) return sendError(res, 400, API_ERROR_CODES.VALIDATION_ERROR, "Please provide a valid screenshot request.");
      const buffer = decodeScreenshot(input.data.imageData, input.data.mimeType);
      if (!buffer) return sendError(res, 400, API_ERROR_CODES.VALIDATION_ERROR, "The screenshot file is invalid or unsupported.");
      try {
        const response = await screenshotAnalyze({ buffer, mimeType: input.data.mimeType, language: input.data.language });
        return res.status(200).json(response);
      } catch (error) {
        if (error instanceof GeminiUnavailableError) {
          return sendError(res, 503, API_ERROR_CODES.ANALYSIS_UNAVAILABLE,
            "Screenshot analysis is unavailable. Paste visible text into the message scanner instead.");
        }
        throw error;
      }
    },
  };
}
