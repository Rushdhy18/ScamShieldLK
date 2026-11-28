import { useEffect, useRef, useState } from "react";
import { analyzeMessage, analyzeUrl } from "../services/api.js";
import { ui } from "../locales/en.js";
import { readAssessment } from "../utils/analysis.js";

const initial = { pending: false, assessment: null, error: "" };

function describeError(error) {
  const byStatus = { 400: "VALIDATION_ERROR", 404: "NOT_FOUND", 413: "PAYLOAD_TOO_LARGE",
    429: "RATE_LIMIT_EXCEEDED", 503: "ANALYSIS_UNAVAILABLE" };
  if (Object.hasOwn(ui.errors, error.code)) return ui.errors[error.code];
  return ui.errors[byStatus[error.status]] ?? ui.errors.DEFAULT;
}

export function useAnalysis() {
  const current = useRef(null);
  const [state, setState] = useState(initial);

  useEffect(() => () => current.current?.abort(), []);

  function reset() {
    current.current?.abort();
    current.current = null;
    setState(initial);
  }

  async function submit(type, text, language) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setState({ ...initial, pending: true });
    try {
      const analyze = type === "url" ? analyzeUrl : analyzeMessage;
      const response = await analyze(text, language, { signal: controller.signal });
      const assessment = readAssessment(response, type);
      if (controller.signal.aborted) return;
      setState({ ...initial, assessment, error: assessment ? "" : ui.errors.INVALID_RESPONSE });
    } catch (error) {
      if (!controller.signal.aborted) setState({ ...initial, error: describeError(error) });
    } finally {
      if (current.current === controller) current.current = null;
    }
  }

  return { ...state, reset, submit };
}
