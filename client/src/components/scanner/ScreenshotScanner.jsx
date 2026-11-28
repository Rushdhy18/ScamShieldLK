import { useEffect, useRef, useState } from "react";
import { ImageUp, LoaderCircle, RefreshCw, ScanLine, Trash2 } from "lucide-react";

const allowed = new Set(["image/png", "image/jpeg", "image/webp"]);
const maxBytes = 3 * 1024 * 1024;

function fileData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1]);
    reader.readAsDataURL(file);
  });
}

export default function ScreenshotScanner({ pending, copy, onAnalyze, onReset }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [issue, setIssue] = useState("");
  const input = useRef(null);

  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choose(candidate) {
    setIssue(""); setConfirmed(false); onReset();
    if (!candidate) { setFile(null); return; }
    if (!allowed.has(candidate.type)) { setFile(null); setIssue(copy.unsupported); return; }
    if (candidate.size > maxBytes) { setFile(null); setIssue(copy.tooLarge); return; }
    setFile(candidate);
  }

  async function submit() {
    if (!file || !confirmed || pending) return;
    try { await onAnalyze({ imageData: await fileData(file), mimeType: file.type, confirmed: true }); }
    catch { setIssue(copy.readError); }
  }

  return (
    <div className="screenshot-form">
      <input ref={input} className="sr-only" type="file" accept="image/png,image/jpeg,image/webp"
        onChange={(event) => choose(event.target.files?.[0])} />
      <div className={`upload-zone ${file ? "has-file" : ""}`}
        onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); choose(event.dataTransfer.files?.[0]); }}>
        {file ? <img src={preview} alt={copy.previewAlt} /> : <ImageUp size={42} aria-hidden="true" />}
        <div><strong>{file ? file.name : copy.drop}</strong>
          <p>{file ? `${(file.size / 1024).toFixed(1)} KB` : copy.formats}</p></div>
        <button type="button" className="button quiet" onClick={() => input.current?.click()}>
          {file ? <RefreshCw size={17} aria-hidden="true" /> : <ImageUp size={17} aria-hidden="true" />}{file ? copy.replace : copy.browse}
        </button>
      </div>
      {issue && <p className="field-error" role="alert">{issue}</p>}
      {file && <button type="button" className="text-button" onClick={() => choose(null)}><Trash2 size={16} aria-hidden="true" />{copy.remove}</button>}
      <div className="privacy screenshot-privacy"><ImageUp size={17} aria-hidden="true" /><p><strong>{copy.privacyTitle}</strong> {copy.privacy}</p></div>
      <label className="confirm-upload"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /> <span>{copy.confirm}</span></label>
      <button className="button primary" type="button" onClick={submit} disabled={!file || !confirmed || pending}>
        {pending ? <LoaderCircle className="spinner" size={18} aria-hidden="true" /> : <ScanLine size={18} aria-hidden="true" />}
        {pending ? copy.analyzing : copy.analyze}
      </button>
    </div>
  );
}
