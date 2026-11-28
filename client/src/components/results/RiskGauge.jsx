export default function RiskGauge({ score, level, copy }) {
  return (
    <div className="gauge" data-risk={level} role="group" aria-label={copy.riskLabels[level] ?? copy.riskLabels.unknown}>
      <div className="gauge-value">
        <strong>{copy.riskLabels[level] ?? copy.riskLabels.unknown}</strong>
        {score !== null && <span>{score}<small> / 100</small></span>}
      </div>
      {score !== null && (
        <>
          <div className="gauge-track" aria-hidden="true">
            <i style={{ left: `${score}%` }} />
          </div>
          <p>{copy.result.heuristic}</p>
        </>
      )}
      {score === null && <p>{copy.result.unknown}</p>}
    </div>
  );
}
