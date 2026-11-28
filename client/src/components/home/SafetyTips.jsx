import { BadgeAlert, Building2, Fingerprint, Link2, MessageCircleQuestion } from "lucide-react";

const icons = [Fingerprint, MessageCircleQuestion, Link2, BadgeAlert, Building2];

export default function SafetyTips({ copy }) {
  return (
    <section id="safety-tips" className="wrap safety" aria-labelledby="tips-heading">
      <h2 id="tips-heading">{copy.tips.heading}</h2>
      <p className="section-copy">{copy.tips.intro}</p>
      <ul className="tips-grid">
        {copy.tips.items.map(([title, description], index) => {
          const Icon = icons[index];
          return (
          <li key={title} className="tip">
            <span className="tip-icon"><Icon size={21} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{description}</p></div>
          </li>
          );
        })}
      </ul>
    </section>
  );
}
