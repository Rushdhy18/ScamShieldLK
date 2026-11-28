import { Link2, MessageSquare, ShieldCheck, ScanLine } from "lucide-react";

export default function HeroSection({ copy }) {
  return (
    <section id="home" className="hero">
      <div className="wrap hero-inner">
        <div>
          <p className="eyebrow"><span />{copy.hero.eyebrow}</p>
          <h1>{copy.hero.first}<br /><em>{copy.hero.second}</em></h1>
          <p className="hero-copy">{copy.hero.body}</p>
          <a className="button primary" href="#scanner"><ScanLine size={18} aria-hidden="true" />{copy.hero.action}</a>
        </div>
        <div className="hero-graphic" aria-hidden="true">
          <div className="radar">
            <div className="radar-shield"><ShieldCheck strokeWidth={1.25} size={100} /></div>
            <span className="radar-node node-message"><MessageSquare size={21} /></span>
            <span className="radar-node node-link"><Link2 size={22} /></span>
            <span className="radar-point point-one" />
            <span className="radar-point point-two" />
          </div>
        </div>
      </div>
    </section>
  );
}
