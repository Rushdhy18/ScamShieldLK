import { lazy, Suspense, useState } from "react";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import HeroSection from "./components/home/HeroSection.jsx";
import SafetyTips from "./components/home/SafetyTips.jsx";
import RecoveryAssistant from "./components/recovery/RecoveryAssistant.jsx";
import Scanner from "./components/scanner/Scanner.jsx";
import { useAnalysis } from "./hooks/useAnalysis.js";
import { getCopy, validLanguage } from "./locales/index.js";
import { useEffect } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import HowItWorks from "./components/home/HowItWorks.jsx";

const ResultPreview = import.meta.env.DEV ? lazy(() => import("./dev/ResultPreview.jsx")) : null;

export default function App() {
  const [page, setPage] = useState(() => location.hash.slice(1));
  const [language, setLanguage] = useState(() => {
    try { return validLanguage(localStorage.getItem("scamshield-language")); } catch { return "en"; }
  });
  const analysis = useAnalysis();
  const copy = getCopy(language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => { const change = () => setPage(location.hash.slice(1)); addEventListener("hashchange", change); return () => removeEventListener("hashchange", change); }, []);
  useEffect(() => { const section = page.startsWith("scanner-") ? "scanner" : page; if (["home", "scanner", "recovery", "safety-tips", "how-it-works", "appearance-preferences", "language-preferences"].includes(section)) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView()); }, [page]);

  function changeLanguage(next) {
    setLanguage(next);
    try { localStorage.setItem("scamshield-language", next); } catch { /* Storage may be disabled. */ }
  }

  return (
    <>
      <a href="#scanner" className="skip-link">{copy.skip}</a>
      <Header language={language} onLanguage={changeLanguage} copy={copy} />
      <main>{page === "login" ? <LoginPage copy={copy.auth} /> : page === "register" ? <RegisterPage copy={copy.auth} /> : ["profile", "preferences", "appearance-preferences", "language-preferences"].includes(page) ? <ProfilePage language={language} onLanguage={changeLanguage} /> : <>
        <HeroSection copy={copy} language={language} />
        <HowItWorks language={language} />
        <Scanner language={language} analysis={analysis} copy={copy} />
        <RecoveryAssistant copy={copy.recovery} />
        {ResultPreview && <Suspense fallback={null}><ResultPreview language={language} /></Suspense>}
        <SafetyTips copy={copy} />
      </>}</main>
      <Footer copy={copy} />
    </>
  );
}
