import { useState } from "react";
import { AppWindow, CheckCircle2, KeyRound, Landmark, Link2, MessageSquareWarning, RotateCcw, Send, WalletCards } from "lucide-react";
import { generateRecoveryPlan, RECOVERY_IDS } from "../../utils/recovery.js";

const icons = { message: MessageSquareWarning, link: Link2, password: KeyRound, banking: Landmark, money: WalletCards, application: AppWindow };

export default function RecoveryAssistant({ copy }) {
  const [selected, setSelected] = useState(new Set());
  const [plan, setPlan] = useState([]);
  const [done, setDone] = useState(new Set());
  function toggle(id) { setSelected((previous) => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; }); setPlan([]); }
  function reset() { setSelected(new Set()); setPlan([]); setDone(new Set()); }
  return (
    <section id="recovery" className="wrap recovery" aria-labelledby="recovery-heading">
      <h2 id="recovery-heading">{copy.heading}</h2><p className="section-copy">{copy.intro}</p>
      <div className="recovery-options">
        {RECOVERY_IDS.map((id) => { const Icon = icons[id]; return <label className={`recovery-option ${selected.has(id) ? "selected" : ""}`} key={id}>
          <input type="checkbox" checked={selected.has(id)} onChange={() => toggle(id)} /><Icon size={22} aria-hidden="true" /><span>{copy.situations[id]}</span>
        </label>; })}
      </div>
      <div className="recovery-controls">
        <button className="button primary" disabled={!selected.size} onClick={() => { setPlan(generateRecoveryPlan(selected, copy)); setDone(new Set()); }}><Send size={17} aria-hidden="true" />{copy.generate}</button>
        <button className="button quiet" disabled={!selected.size && !plan.length} onClick={reset}><RotateCcw size={17} aria-hidden="true" />{copy.reset}</button>
      </div>
      {plan.length > 0 && <section className="panel recovery-plan" aria-labelledby="plan-heading"><h3 id="plan-heading"><CheckCircle2 size={20} aria-hidden="true" />{copy.plan}</h3>
        <p className="muted">{copy.noSecrets}</p><ol>{plan.map((action, index) => <li key={action.text} data-priority={action.priority}>
          <label><input type="checkbox" checked={done.has(index)} onChange={() => setDone((previous) => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next; })} />
            <span><small>{copy.priority[action.priority]}</small>{action.text}</span></label></li>)}</ol>
      </section>}
    </section>
  );
}
