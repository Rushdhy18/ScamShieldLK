import { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { getHealth } from "../../services/api.js";

export default function Footer({ copy }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    async function checkHealth() {
      try {
        const health = await getHealth({ signal: controller.signal });
        if (!controller.signal.aborted) {
          setStatus(health.status === "ok" && health.service === "ScamShield LK" ? "online" : "offline");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("offline");
      }
    }
    checkHealth();
    return () => controller.abort();
  }, [attempt]);

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <p className="footer-brand"><ShieldCheck size={20} aria-hidden="true" /> ScamShield LK</p>
          <p>{copy.footer.project}</p>
          <p>{copy.footer.guidance}</p>
        </div>
        <div className="health">
          <span role="status"><i className={`status-dot ${status}`} aria-hidden="true" />{copy.footer[status]}</span>
          <button type="button" className="icon-button" aria-label={copy.footer.retry} disabled={status === "loading"}
            onClick={() => { setStatus("loading"); setAttempt((value) => value + 1); }}>
            <RefreshCw size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
