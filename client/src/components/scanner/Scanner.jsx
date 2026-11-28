import { useEffect, useState } from "react";
import { CircleAlert, ImageUp, Link2, LoaderCircle, LockKeyhole, MessageSquare, ScanLine, Shield, Trash2 } from "lucide-react";
import { limits, validateInput } from "../../utils/analysis.js";
import { languages } from "../../locales/index.js";
import AnalysisResults from "../results/AnalysisResults.jsx";
import ScreenshotScanner from "./ScreenshotScanner.jsx";

const examples = {
  "Prize notice": "Example notice: You have won an unexpected prize. Reply today to claim it.",
  "Account alert": "Example notice: Your account will close today. Contact the sender to verify your details.",
};

export default function Scanner({ language, analysis, copy }) {
  const [type, setType] = useState("message");
  useEffect(() => {
    const syncMode = () => {
      const mode = location.hash.slice(1).replace(/^scanner-/, "");
      if (["message", "url", "screenshot"].includes(mode)) setType(mode);
    };
    syncMode();
    addEventListener("hashchange", syncMode);
    return () => removeEventListener("hashchange", syncMode);
  }, []);
  const [inputs, setInputs] = useState({ message: "", url: "" });
  const [touched, setTouched] = useState(false);
  const { pending, assessment, error, reset, submit } = analysis;
  const value = inputs[type] ?? "";
  const issue = type === "screenshot" ? "" : validateInput(type, value, language, copy.validation);
  const showIssue = (touched || value.length > 0) && Boolean(issue);

  function selectType(event) {
    setType(event.target.value);
    setTouched(false);
    reset();
  }

  function updateValue(next) {
    setInputs((previous) => ({ ...previous, [type]: next }));
    reset();
  }

  function send(event) {
    event.preventDefault();
    if (type === "screenshot") return;
    setTouched(true);
    if (!issue && !pending) submit(type, value.trim(), language);
  }

  const fieldProps = {
    id: `scan-${type}`,
    name: type,
    maxLength: limits[type],
    placeholder: copy.scanner[type]?.placeholder ?? "",
    value,
    onChange: (event) => updateValue(event.target.value),
    onBlur: () => setTouched(true),
    "aria-invalid": showIssue || undefined,
    "aria-describedby": showIssue ? "scan-count scan-issue" : "scan-count",
  };

  return (
    <section id="scanner" className="wrap scanner-section" aria-labelledby="scanner-heading" tabIndex={-1}>
      <h2 id="scanner-heading">{copy.scannerText.heading}</h2>
      <p className="section-copy">{copy.scannerText.intro}</p>
      <div className="scanner-grid">
        <form className="panel scanner-form" noValidate onSubmit={send}>
          <fieldset className="segments">
            <legend className="sr-only">{copy.scannerText.mode}</legend>
            {[["message", MessageSquare], ["url", Link2], ["screenshot", ImageUp]].map(([mode, Icon]) => (
              <label className="segment" key={mode}>
                <input type="radio" name="scan-type" value={mode} checked={type === mode} onChange={selectType} />
                <span><Icon size={17} aria-hidden="true" />{copy.scanLabels[mode]}</span>
              </label>
            ))}
          </fieldset>
          {type === "screenshot" ? (
            <ScreenshotScanner pending={pending} copy={copy.screenshot} onReset={reset}
              onAnalyze={(image) => submit("screenshot", image, language)} />
          ) : <><div className="field-heading">
            <label htmlFor={fieldProps.id}>{copy.scanner[type].label}</label>
            <span id="scan-count">{copy.scannerText.count(value.length, limits[type])}</span>
          </div>
          {type === "message"
            ? <textarea key="message" {...fieldProps} rows={5} />
            : <input key="url" {...fieldProps} type="url" inputMode="url" autoComplete="off" spellCheck={false} />}
          {showIssue && <p className="field-error" id="scan-issue">{issue}</p>}
          {type === "message" && (
            <div className="examples">
              <span>{copy.scannerText.example}</span>
              {Object.entries(examples).map(([label, text]) => (
                <button type="button" className="example-button" key={label} onClick={() => updateValue(text)}>{label === "Prize notice" ? copy.scannerText.prize : copy.scannerText.account}</button>
              ))}
            </div>
          )}
          <div className="scan-actions">
            <button className="button primary" type="submit" disabled={Boolean(issue) || pending}>
              {pending ? <LoaderCircle className="spinner" size={18} aria-hidden="true" /> : <ScanLine size={18} aria-hidden="true" />}
              {pending ? copy.scannerText.analyzing : error ? copy.scannerText.retry : copy.scannerText.analyze}
            </button>
            <button className="button quiet" type="button" disabled={!value}
              onClick={() => { updateValue(""); setTouched(false); }}>
              <Trash2 size={16} aria-hidden="true" />{copy.scannerText.clear}
            </button>
          </div>
          <div className="privacy">
            <LockKeyhole size={17} aria-hidden="true" />
            <p><strong>{copy.scannerText.privacy}</strong> {copy.scannerText.privacyBody}</p>
          </div>
          </>}
        </form>

        <div className="result-pane">
          <p className="sr-only" role="status">{assessment ? copy.scannerText.readyStatus : ""}</p>
          {assessment ? <AnalysisResults assessment={assessment} requestedLanguage={analysis.requestedLanguage ?? language} displayLanguage={language} copy={copy} /> : (
            <section className="panel result-placeholder" aria-labelledby="result-heading">
              <h3 id="result-heading"><Shield size={19} aria-hidden="true" />{copy.scanner.result}</h3>
              <div className="result-placeholder-body">
                {pending ? (
                  <div role="status"><LoaderCircle className="placeholder-icon spinner" size={45} aria-hidden="true" />
                    <p className="placeholder-title">{copy.scannerText.analyzing} {copy.scanLabels[type]}…</p></div>
                ) : error ? (
                  <div role="alert"><CircleAlert className="placeholder-icon" size={45} aria-hidden="true" />
                    <p className="placeholder-title">{copy.scannerText.unavailable}</p><p>{type === "screenshot" && error === "ANALYSIS_UNAVAILABLE" ? copy.screenshot.unavailable : copy.errors[error] ?? copy.errors.DEFAULT}</p></div>
                ) : (
                  <div><ScanLine className="placeholder-icon" size={46} aria-hidden="true" />
                    <p className="placeholder-title">{copy.scanner.ready}</p><p>{copy.scanner.how}</p>
                    <p className="result-language">{copy.scannerText.requested} <strong>{languages[language].option}</strong></p></div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
