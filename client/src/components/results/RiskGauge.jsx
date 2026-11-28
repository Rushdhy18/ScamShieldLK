import { riskLabels } from "../../locales/en.js";

export default function RiskGauge({ score, level }) {
  return (
    <div className="gauge" data-risk={level}>
      <div className="gauge-value">
        <strong>{riskLabels[level]}</strong>
        {score !== null && <span>{score}<small> / 100</small></span>}
      </div>
      {score !== null && (
        <>
          <div className="gauge-track" aria-hidden="true">
            <i style={{ left: `${score}%` }} />
          </div>
          <p>Heuristic risk indicator</p>
        </>
      )}
      {score === null && <p>There was too little evidence to assign a risk score.</p>}
    </div>
  );
}
