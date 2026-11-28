import { useState } from "react";
import AnalysisResults from "../components/results/AnalysisResults.jsx";
import { previews } from "./previewFixtures.js";
import { getCopy } from "../locales/index.js";

export default function ResultPreview({ language }) {
  const [index, setIndex] = useState(0);
  return (
    <details className="wrap dev-preview">
      <summary>Development preview · Simulated results</summary>
      <label className="preview-select">
        Example assessment
        <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {previews.map(({ label }, i) => <option key={label} value={i}>{label}</option>)}
        </select>
      </label>
      <p className="preview-label">Simulated example · No scan was performed</p>
      <AnalysisResults assessment={previews[index].response.data} requestedLanguage={language} copy={getCopy(language)} />
    </details>
  );
}
