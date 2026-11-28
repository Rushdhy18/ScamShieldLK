import { useEffect, useRef, useState } from "react";
import { analyzeMessage, analyzeScreenshot, analyzeUrl } from "../services/api.js";
import { readAssessment } from "../utils/analysis.js";
import { analysisErrorCode } from "../utils/errors.js";

const initial = { pending: false, assessment: null, error: "" };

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
      const analyze = type === "url" ? analyzeUrl : type === "screenshot" ? analyzeScreenshot : analyzeMessage;
      const response = await analyze(text, language, { signal: controller.signal });
      const assessment = readAssessment(response, type);
      if (controller.signal.aborted) return;
      setState({ ...initial, assessment, error: assessment ? "" : "INVALID_RESPONSE", requestedLanguage: language });
    } catch (error) {
      if (!controller.signal.aborted) setState({ ...initial, error: analysisErrorCode(error) });
    } finally {
      if (current.current === controller) current.current = null;
    }
  }

  return { ...state, reset, submit };
}
