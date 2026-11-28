import { Link2, MessageSquare, ShieldCheck, ScanLine, ImageUp, BrainCircuit } from "lucide-react";

const heroExtra = {
  en: { subtitle: "Stay One Step Ahead of Scams.", how: "How It Works", trust: ["AI-Assisted Analysis", "Multilingual Support", "Guest Access", "Privacy-Conscious Design"] },
  si: { subtitle: "වංචාවලට වඩා පියවරක් ඉදිරියෙන් සිටින්න.", how: "ක්‍රියා කරන ආකාරය", trust: ["AI සහාය", "බහුභාෂා සහාය", "අමුත්තන්ට ප්‍රවේශය", "පෞද්ගලිකත්වය පිළිබඳ සැලකිල්ල"] },
  ta: { subtitle: "மோசடிகளை விட ஒரு படி முன்னே இருங்கள்.", how: "செயல்முறை", trust: ["AI உதவி", "பல மொழி ஆதரவு", "விருந்தினர் அணுகல்", "தனியுரிமைக் கவனம்"] },
};

export default function HeroSection({ copy, language = "en" }) {
  const extra = heroExtra[language] ?? heroExtra.en;
  return (
    <section id="home" className="hero">
      <div className="wrap hero-inner">
        <div>
          <p className="eyebrow"><span />AI-POWERED DIGITAL SAFETY</p>
          <h1>{copy.hero.first}<br /><em>{copy.hero.second}</em></h1>
          <h2 className="hero-subheading">{extra.subtitle}</h2>
          <p className="hero-copy">{copy.hero.body}</p>
          <div className="hero-actions"><a className="button primary" href="#scanner"><ScanLine size={18} aria-hidden="true" />{copy.hero.action}</a><a className="button quiet" href="#how-it-works">{extra.how}</a></div>
          <div className="trust-row">{extra.trust.map((label) => <span key={label}>{label}</span>)}</div>
        </div>
        <div className="hero-graphic" aria-hidden="true">
          <div className="radar">
            <div className="radar-shield"><ShieldCheck strokeWidth={1.25} size={100} /></div>
            <span className="radar-node node-message"><MessageSquare size={21} /></span>
            <span className="radar-node node-link"><Link2 size={22} /></span>
            <span className="radar-node node-image"><ImageUp size={21} /></span>
            <span className="radar-node node-ai"><BrainCircuit size={21} /></span>
            <span className="radar-point point-one" />
            <span className="radar-point point-two" />
          </div>
        </div>
      </div>
    </section>
  );
}
