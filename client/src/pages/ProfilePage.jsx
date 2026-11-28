import { Mail, UserRound, Sun, Moon, Check, MessageSquareText, Link2, ImageUp, ShieldPlus, LogOut, ShieldCheck } from "lucide-react";
import { Navigate } from "./ProfileRedirect.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { getCopy } from "../locales/index.js";

export default function ProfilePage({ language, onLanguage }) {
  const { user, loading, logout } = useAuth();
  const { theme, changeTheme } = useTheme();
  const text = getCopy(language).profile;
  if (loading) return <section className="wrap profile-page" aria-busy="true"><p className="muted">{text.loading}</p></section>;
  if (!user) return <Navigate />;

  const initials = user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
  const actions = [
    { href: "#scanner-message", icon: MessageSquareText, title: text.message, description: text.messageDescription },
    { href: "#scanner-url", icon: Link2, title: text.url, description: text.urlDescription },
    { href: "#scanner-screenshot", icon: ImageUp, title: text.screenshot, description: text.screenshotDescription },
    { href: "#recovery", icon: ShieldPlus, title: text.recovery, description: text.recoveryDescription },
  ];

  return <section className="wrap profile-page" aria-labelledby="profile-heading">
    <h1 id="profile-heading">{text.heading}</h1><p className="section-copy">{text.intro}</p>
    <div className="panel profile-overview"><span className="avatar avatar-large" aria-hidden="true">{initials}</span><div><h2>{user.name}</h2><p className="muted">{user.email}</p><span className="account-state"><ShieldCheck size={15} />{text.signedIn}</span></div></div>
    <div className="profile-grid">
      <section className="panel profile-card"><h2>{text.personal}</h2><dl className="profile-details"><div><dt><UserRound size={17} />{text.fullName}</dt><dd>{user.name}</dd></div><div><dt><Mail size={17} />{text.email}</dt><dd>{user.email}</dd></div></dl></section>
      <section id="appearance-preferences" className="panel profile-card"><h2>{text.appearance}</h2><div className="theme-options">{[["light", Sun, text.light], ["dark", Moon, text.dark]].map(([value, Icon, label]) => <button type="button" key={value} className={`theme-option ${theme === value ? "selected" : ""}`} aria-pressed={theme === value} onClick={() => changeTheme(value)}><span className={`theme-miniature ${value}`} aria-hidden="true"><span /><span /></span><span className="theme-option-label"><Icon size={20} />{label}</span>{theme === value && <Check size={18} className="theme-selected-icon" aria-hidden="true" />}</button>)}</div></section>
      <section id="language-preferences" className="panel profile-card"><h2>{text.language}</h2><label className="profile-language-label" htmlFor="profile-language">{text.chooseLanguage}</label><select id="profile-language" className="profile-language" value={language} onChange={(event) => onLanguage(event.target.value)}><option value="en">English</option><option value="si">සිංහල — Sinhala</option><option value="ta">தமிழ் — Tamil</option></select></section>
      <section className="panel profile-card"><h2>{text.security}</h2><p className="muted">{text.securityReminder}</p><button type="button" className="button quiet" onClick={async () => { await logout(); location.hash = "home"; }}><LogOut size={18} />{text.signOut}</button></section>
    </div>
    <section className="panel profile-card profile-actions"><h2>{text.quickActions}</h2><div className="quick-links">{actions.map(({ href, icon: Icon, title, description }) => <a key={href} href={href}><span className="feature-icon"><Icon size={21} /></span><span><strong>{title}</strong><small>{description}</small></span></a>)}</div></section>
  </section>;
}
