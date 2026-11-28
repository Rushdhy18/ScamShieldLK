import { CircleAlert, CircleCheck, ListChecks, Shield, TriangleAlert } from "lucide-react";
import { languages } from "../../locales/index.js";
import RiskGauge from "./RiskGauge.jsx";

function WarningSigns({ findings, language, copy }) {
  return (
    <section>
      <h4><TriangleAlert size={17} aria-hidden="true" />{copy.result.warnings}</h4>
      {findings.length ? (
        <ul className="warnings">
          {findings.map((finding, index) => (
            <li key={`${finding.code}-${index}`} data-severity={finding.severity}>
              <div className="warning-title"><CircleAlert size={17} aria-hidden="true" /><strong lang={language}>{finding.title}</strong></div>
              <p lang={language}>{finding.description}</p>
              <small className="warning-meta">{copy.severityLabels[finding.severity] ?? finding.severity} {copy.result.severity} · {copy.sourceLabels[finding.source] ?? finding.source}</small>
            </li>
          ))}
        </ul>
      ) : <p className="muted">{copy.result.none}</p>}
    </section>
  );
}

export default function AnalysisResults({ assessment, requestedLanguage, displayLanguage = requestedLanguage, copy }) {
  const { riskScore, riskLevel, scanType, scamCategory, analysisMode, language, analyzedAt,
    summary, warningSigns, recommendations, disclaimer } = assessment;
  const hybrid = analysisMode === "hybrid";
  const dateLabel = new Date(analyzedAt).toLocaleString(displayLanguage, { dateStyle: "medium", timeStyle: "short" });

  return (
    <article className="panel assessment">
      <h3><Shield size={19} aria-hidden="true" />{copy.result.heading}</h3>
      <RiskGauge score={riskScore} level={riskLevel} copy={copy} />
      <dl className="assessment-facts">
        <div><dt>{copy.result.scanType}</dt><dd>{copy.scanLabels[scanType] ?? scanType}</dd></div>
        <div><dt>{copy.result.category}</dt><dd>{copy.categoryLabels[scamCategory] ?? copy.categoryLabels.unknown}</dd></div>
        <div><dt>{copy.result.language}</dt><dd>{languages[language]?.option ?? language}</dd></div>
        <div><dt>{copy.result.analyzed}</dt><dd><time dateTime={analyzedAt}>{dateLabel}</time></dd></div>
      </dl>
      <p className={`mode-note ${hybrid ? "hybrid" : "rules"}`}>
        {hybrid ? <CircleCheck size={17} aria-hidden="true" /> : <CircleAlert size={17} aria-hidden="true" />}
        {hybrid ? copy.result.hybrid : copy.result.rules}
      </p>
      {language !== requestedLanguage && (
        <p className="mode-note">{copy.result.fallback(languages[requestedLanguage]?.option ?? requestedLanguage, languages[language]?.option ?? language)}</p>
      )}
      {displayLanguage !== requestedLanguage && <p className="mode-note">{copy.result.original(languages[language]?.option ?? language)}</p>}
      <p className="summary" lang={language}>{summary}</p>
      <WarningSigns findings={warningSigns} language={language} copy={copy} />
      <section className="actions-card">
        <h4><ListChecks size={18} aria-hidden="true" />{copy.result.actions}</h4>
        {recommendations.length ? (
          <ol className="recommendations" lang={language}>
            {recommendations.map((item, index) => <li key={index}>{item}</li>)}
          </ol>
        ) : <p className="muted">{copy.result.noActions}</p>}
      </section>
      <p className="disclaimer" lang={language}>{disclaimer}</p>
    </article>
  );
}
