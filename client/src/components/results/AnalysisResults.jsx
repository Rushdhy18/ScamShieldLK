import { CircleAlert, CircleCheck, ListChecks, Shield, TriangleAlert } from "lucide-react";
import { categoryLabels, languages, scanLabels, severityLabels, sourceLabels } from "../../locales/en.js";
import RiskGauge from "./RiskGauge.jsx";

function WarningSigns({ findings, language }) {
  return (
    <section>
      <h4><TriangleAlert size={17} aria-hidden="true" /> Warning signs</h4>
      {findings.length ? (
        <ul className="warnings">
          {findings.map((finding, index) => (
            <li key={`${finding.code}-${index}`}>
              <div className="warning-title"><CircleAlert size={17} aria-hidden="true" /><strong lang={language}>{finding.title}</strong></div>
              <p lang={language}>{finding.description}</p>
              <small>{severityLabels[finding.severity]} severity · {sourceLabels[finding.source]}</small>
            </li>
          ))}
        </ul>
      ) : <p className="muted">No warning signs were reported. Verify unexpected requests independently.</p>}
    </section>
  );
}

export default function AnalysisResults({ assessment, requestedLanguage }) {
  const { riskScore, riskLevel, scanType, scamCategory, analysisMode, language, analyzedAt,
    summary, warningSigns, recommendations, disclaimer } = assessment;
  const hybrid = analysisMode === "hybrid";
  const dateLabel = new Date(analyzedAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });

  return (
    <article className="panel assessment">
      <h3><Shield size={19} aria-hidden="true" /> Risk assessment</h3>
      <RiskGauge score={riskScore} level={riskLevel} />
      <dl className="assessment-facts">
        <div><dt>Scan type</dt><dd>{scanLabels[scanType]}</dd></div>
        <div><dt>Potential category</dt><dd>{categoryLabels[scamCategory]}</dd></div>
        <div><dt>Language</dt><dd>{languages[language].name}</dd></div>
        <div><dt>Analyzed</dt><dd><time dateTime={analyzedAt}>{dateLabel}</time></dd></div>
      </dl>
      <p className="mode-note">
        {hybrid ? <CircleCheck size={17} aria-hidden="true" /> : <CircleAlert size={17} aria-hidden="true" />}
        {hybrid ? "Local rules and AI-assisted analysis contributed to this report." :
          "Local rules only. AI analysis was disabled, unavailable or supplied no usable findings."}
      </p>
      {language !== requestedLanguage && (
        <p className="mode-note">The {languages[requestedLanguage].name} explanation was unavailable. The response is in {languages[language].name}.</p>
      )}
      <p className="summary" lang={language}>{summary}</p>
      <WarningSigns findings={warningSigns} language={language} />
      <section>
        <h4><ListChecks size={18} aria-hidden="true" /> What you can do</h4>
        {recommendations.length ? (
          <ol className="recommendations" lang={language}>
            {recommendations.map((item, index) => <li key={index}>{item}</li>)}
          </ol>
        ) : <p className="muted">No specific recommendations were provided.</p>}
      </section>
      <p className="disclaimer" lang={language}>{disclaimer}</p>
    </article>
  );
}
