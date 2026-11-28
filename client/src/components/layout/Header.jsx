import { useState } from "react";
import { Globe2, Menu, ShieldCheck, X } from "lucide-react";
import { languages, ui } from "../../locales/en.js";

export default function Header({ language, onLanguage }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a href="#home" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><ShieldCheck size={22} aria-hidden="true" /></span>
          ScamShield <span className="accent">LK</span>
        </a>
        <button type="button" className="icon-button menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <nav id="main-nav" aria-label="Main" className={open ? "nav-links open" : "nav-links"}>
          {Object.entries(ui.navigation).map(([target, label]) => (
            <a key={target} href={`#${target}`} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <label className="language-select">
          <Globe2 size={16} aria-hidden="true" />
          <span className="sr-only">Analysis language</span>
          <select value={language} onChange={(event) => onLanguage(event.target.value)}>
            {Object.entries(languages).map(([code, { option }]) =>
              <option key={code} value={code} lang={code}>{option}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}
