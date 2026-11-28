import { BadgeAlert, Building2, Fingerprint, Link2, MessageCircleQuestion } from "lucide-react";

const tips = [
  [Fingerprint, "Keep codes private", "Never share passwords, OTPs or bank details over a message or call."],
  [MessageCircleQuestion, "Verify the sender", "Check an unexpected request with the person through a channel you already trust."],
  [Link2, "Leave unknown links unopened", "Use a saved bookmark or type the organisation’s known address yourself."],
  [BadgeAlert, "Pause under pressure", "Take time to check urgent demands and prizes that sound too good to be true."],
  [Building2, "Use official channels", "Call the number listed on an organisation’s official website or on your card."],
];

export default function SafetyTips() {
  return (
    <section id="safety-tips" className="wrap safety" aria-labelledby="tips-heading">
      <h2 id="tips-heading">Safety tips</h2>
      <p className="section-copy">What to do when a message or link feels suspicious.</p>
      <ul className="tips-grid">
        {tips.map(([Icon, title, description]) => (
          <li key={title} className="tip">
            <span className="tip-icon"><Icon size={21} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{description}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
