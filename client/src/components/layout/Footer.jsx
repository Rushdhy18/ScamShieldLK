import { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { getHealth } from "../../services/api.js";

const statusLabels = {
  loading: "Checking connection",
  online: "Backend connected",
  offline: "Backend unavailable",
};

export default function Footer() {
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
          <p>A university hackathon project for digital safety in Sri Lanka.</p>
          <p>Use these assessments as guidance and verify sensitive requests independently.</p>
        </div>
        <div className="health">
          <span role="status"><i className={`status-dot ${status}`} aria-hidden="true" />{statusLabels[status]}</span>
          <button type="button" className="icon-button" aria-label="Check connection" disabled={status === "loading"}
            onClick={() => { setStatus("loading"); setAttempt((value) => value + 1); }}>
            <RefreshCw size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
