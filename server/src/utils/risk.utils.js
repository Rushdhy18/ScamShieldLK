import { RISK_LEVELS } from "../constants/analysis.constants.js";

const [low, caution, elevated, high, unknown] = RISK_LEVELS;

export function getRiskLevel(score) {
  if (score === null) return unknown;
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new RangeError("Risk score must be an integer from 0 to 100 or null.");
  }
  if (score < 25) return low;
  if (score < 50) return caution;
  if (score < 75) return elevated;
  return high;
}
