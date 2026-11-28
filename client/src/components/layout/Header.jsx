import { useState } from "react";
import { Globe2, LogIn, Menu, ShieldCheck, Sun, Moon, ChevronDown, X } from "lucide-react";
import { languages } from "../../locales/index.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";

export default function Header({ language, onLanguage, copy }) {
  const [open, setOpen] = useState(false);
  const auth = useAuth();
  const { theme, changeTheme } = useTheme();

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
          {Object.entries({ ...copy.navigation, "how-it-works": language === "si" ? "ක්‍රියා කරන ආකාරය" : language === "ta" ? "செயல்முறை" : "How It Works" }).map(([target, label]) => (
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
        <button type="button" className="icon-button theme-toggle" onClick={() => changeTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} title={theme === "light" ? "Dark mode" : "Light mode"}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
        {auth.user ? <details className="user-dropdown"><summary><span className="avatar">{auth.user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="user-name">{auth.user.name}</span><ChevronDown size={16} /></summary><div className="dropdown-panel"><a href="#profile">{language === "si" ? "මගේ පැතිකඩ" : language === "ta" ? "எனது சுயவிவரம்" : "My Profile"}</a><a href="#preferences">{language === "si" ? "මනාපයන්" : language === "ta" ? "விருப்பங்கள்" : "Preferences"}</a><button type="button" onClick={async () => { await auth.logout(); location.hash = "home"; }}>{copy.auth.logout}</button></div></details>
          : <a className="icon-button login-link" href="#login"><LogIn size={17} />{copy.auth.signIn}</a>}
      </div>
    </header>
  );
}
