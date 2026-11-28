import { Link2, MessageSquare, ShieldCheck, ScanLine } from "lucide-react";

export default function HeroSection() {
  return (
    <section id="home" className="hero">
      <div className="wrap hero-inner">
        <div>
          <p className="eyebrow"><span /> Digital safety for Sri Lanka</p>
          <h1>Think Before<br /><em>You Click.</em></h1>
          <p className="hero-copy">Check suspicious messages and links for warning signs. Get practical guidance on what to do next.</p>
          <a className="button primary" href="#scanner"><ScanLine size={18} aria-hidden="true" /> Open scanner</a>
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
