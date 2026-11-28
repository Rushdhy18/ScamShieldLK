import { analyzeMessageRules } from "../engines/message.engine.js";
import { analyzeUrlRules } from "../engines/url.engine.js";
import { aggregateRiskAssessment } from "../engines/risk.engine.js";
import { buildAnalysisResponse } from "../utils/analysis-response.js";
import { analyzeWithGemini } from "./gemini.service.js";

export class AnalysisUnavailableError extends Error {}

const ruleEngines = { message: analyzeMessageRules, url: analyzeUrlRules };

export function createContentAnalyzer({ gemini = analyzeWithGemini, rules = ruleEngines } = {}) {
  return async function analyzeContent({ scanType, content, language }) {
    let ruleResult;
    try {
      ruleResult = rules[scanType](content);
    } catch {
      // Both public modes require local checks. Never present an AI-only report as hybrid.
      throw new AnalysisUnavailableError();
    }
    let ai;
    try {
      ai = await gemini({ scanType, content, language }, { withEvidence: true });
    } catch {
      // A provider failure leaves the independent local assessment intact.
    }
    const assessment = aggregateRiskAssessment({ scanType, language, ruleResult,
      aiResult: ai?.result, citations: ai?.citations });
    return buildAnalysisResponse(assessment, ai?.result?.recommendations);
  };
}

export const analyzeContent = createContentAnalyzer();
