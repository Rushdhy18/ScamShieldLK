import { Navigate } from "./ProfileRedirect.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { Sun, Moon, MessageSquareText, Link2, ImageUp, ShieldPlus } from "lucide-react";

const labels = {
  en: ["My Profile", "Manage your account and personalize your ScamShield LK experience.", "Personal Information", "Full Name", "Email Address", "Appearance Preferences", "Light Mode", "Dark Mode", "Language Preferences", "Quick Actions", "Account Security", "Sign Out", "Scan a Message", "Check a URL", "Scan a Screenshot", "Open Recovery Assistant", "Keep your password private and verify unexpected requests independently."],
  si: ["මගේ පැතිකඩ", "ඔබේ ගිණුම සහ මනාපයන් කළමනාකරණය කරන්න.", "පෞද්ගලික තොරතුරු", "සම්පූර්ණ නම", "ඊමේල් ලිපිනය", "පෙනුම", "ආලෝක තේමාව", "අඳුරු තේමාව", "භාෂා මනාපය", "ඉක්මන් ක්‍රියා", "ගිණුම් ආරක්ෂාව", "ඉවත් වන්න", "පණිවිඩයක් පරීක්ෂා කරන්න", "URL පරීක්ෂා කරන්න", "තිර රුවක් පරීක්ෂා කරන්න", "ප්‍රතිසාධන සහාය", "මුරපදය රහසිගතව තබා ගන්න."],
  ta: ["எனது சுயவிவரம்", "உங்கள் கணக்கையும் விருப்பங்களையும் நிர்வகிக்கவும்.", "தனிப்பட்ட தகவல்", "முழுப் பெயர்", "மின்னஞ்சல் முகவரி", "தோற்ற விருப்பங்கள்", "ஒளி தோற்றம்", "இருள் தோற்றம்", "மொழி விருப்பம்", "விரைவுச் செயல்கள்", "கணக்குப் பாதுகாப்பு", "வெளியேறு", "செய்தியைச் சோதிக்கவும்", "URL ஐச் சோதிக்கவும்", "திரைப்பிடிப்பைச் சோதிக்கவும்", "மீட்பு உதவி", "கடவுச்சொல்லைத் தனிப்பட்டதாக வைத்திருங்கள்."],
};

export default function ProfilePage({ language, onLanguage }) {
  const { user, loading, logout } = useAuth();
  const { theme, changeTheme } = useTheme();
  const w = labels[language] ?? labels.en;
  if (loading) return <main className="wrap profile-page" aria-busy="true">…</main>;
  if (!user) return <Navigate />;
  const initials = user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
  const icons = [MessageSquareText, Link2, ImageUp, ShieldPlus];
  return <section className="wrap profile-page"><h1>{w[0]}</h1><p className="section-copy">{w[1]}</p>
    <div className="panel profile-overview"><span className="avatar avatar-large">{initials}</span><div><h2>{user.name}</h2><p className="muted">{user.email}</p></div></div>
    <div className="profile-grid"><div className="panel profile-card"><h2>{w[2]}</h2><dl><dt>{w[3]}</dt><dd>{user.name}</dd><dt>{w[4]}</dt><dd>{user.email}</dd></dl></div>
      <div id="preferences" className="panel profile-card"><h2>{w[5]}</h2><div className="theme-options">{[["light", Sun, w[6]], ["dark", Moon, w[7]]].map(([value, Icon, label]) => <button type="button" key={value} className={`theme-option ${theme === value ? "selected" : ""}`} aria-pressed={theme === value} onClick={() => changeTheme(value)}><Icon size={23} />{label}</button>)}</div><h3>{w[8]}</h3><select className="profile-language" value={language} onChange={(event) => onLanguage(event.target.value)} aria-label={w[8]}><option value="en">English</option><option value="si">සිංහල</option><option value="ta">தமிழ்</option></select></div>
      <div className="panel profile-card"><h2>{w[9]}</h2><div className="quick-links">{icons.map((Icon, i) => <a key={i} href={i === 3 ? "#recovery" : "#scanner"}><Icon size={20} />{w[12 + i]}</a>)}</div></div>
      <div className="panel profile-card"><h2>{w[10]}</h2><p className="muted">{w[16]}</p><button className="button quiet" onClick={async () => { await logout(); location.hash = "home"; }}>{w[11]}</button></div></div>
  </section>;
}
