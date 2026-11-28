import { useEffect, useRef, useState } from "react";
import { Globe2, LogIn, Menu, ShieldCheck, Sun, Moon, ChevronDown, X, LogOut } from "lucide-react";
import { languages } from "../../locales/index.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";

export default function Header({ language, onLanguage, copy }) {
  const [open, setOpen] = useState(false);
  const accountMenu = useRef(null);
  const auth = useAuth();
  const { theme, changeTheme } = useTheme();
  useEffect(() => {
    const closeOutside = (event) => { if (!accountMenu.current?.contains(event.target)) accountMenu.current?.removeAttribute("open"); };
    const closeEscape = (event) => { if (event.key === "Escape" && accountMenu.current?.open) { accountMenu.current.open = false; accountMenu.current.querySelector("summary")?.focus(); } };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("pointerdown", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, []);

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
        {auth.user ? <details ref={accountMenu} className="user-dropdown"><summary><span className="avatar">{auth.user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="user-name">{auth.user.name}</span><ChevronDown size={16} /></summary><div className="dropdown-panel"><a href="#profile" onClick={() => { accountMenu.current.open = false; }}>{copy.profile.heading}</a><a href="#appearance-preferences" onClick={() => { accountMenu.current.open = false; }}>{copy.profile.appearance}</a><a href="#language-preferences" onClick={() => { accountMenu.current.open = false; }}>{copy.profile.language}</a><button type="button" onClick={async () => { await auth.logout(); accountMenu.current?.removeAttribute("open"); location.hash = "home"; }}><LogOut size={16} />{copy.profile.signOut}</button></div></details>
          : <a className="icon-button login-link" href="#login"><LogIn size={17} />{copy.auth.signIn}</a>}
      </div>
    </header>
  );
}
