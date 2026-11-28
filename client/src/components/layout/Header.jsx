import { useState } from "react";
import { Globe2, Menu, ShieldCheck, X } from "lucide-react";
import { languages } from "../../locales/index.js";

export default function Header({ language, onLanguage, copy }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a href="#home" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><ShieldCheck size={22} aria-hidden="true" /></span>
          ScamShield <span className="accent">LK</span>
        </a>
        <button type="button" className="icon-button menu-toggle" aria-label={open ? copy.menuClose : copy.menuOpen}
          aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <nav id="main-nav" aria-label="Main" className={open ? "nav-links open" : "nav-links"}>
          {Object.entries(copy.navigation).map(([target, label]) => (
            <a key={target} href={`#${target}`} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <label className="language-select">
          <Globe2 size={16} aria-hidden="true" />
          <span className="sr-only">{copy.languageLabel}</span>
          <select value={language} onChange={(event) => onLanguage(event.target.value)}>
            {Object.entries(languages).map(([code, { option }]) =>
              <option key={code} value={code} lang={code}>{option}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}
