import { lazy, Suspense, useState } from "react";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import HeroSection from "./components/home/HeroSection.jsx";
import SafetyTips from "./components/home/SafetyTips.jsx";
import Scanner from "./components/scanner/Scanner.jsx";
import { useAnalysis } from "./hooks/useAnalysis.js";
import { getCopy, validLanguage } from "./locales/index.js";
import { useEffect } from "react";

const ResultPreview = import.meta.env.DEV ? lazy(() => import("./dev/ResultPreview.jsx")) : null;

export default function App() {
  const [language, setLanguage] = useState(() => {
    try { return validLanguage(localStorage.getItem("scamshield-language")); } catch { return "en"; }
  });
  const analysis = useAnalysis();
  const copy = getCopy(language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);

  function changeLanguage(next) {
    setLanguage(next);
    try { localStorage.setItem("scamshield-language", next); } catch { /* Storage may be disabled. */ }
  }

  return (
    <>
      <a href="#scanner" className="skip-link">{copy.skip}</a>
      <Header language={language} onLanguage={changeLanguage} copy={copy} />
      <main>
        <HeroSection copy={copy} />
        <Scanner language={language} analysis={analysis} copy={copy} />
        {ResultPreview && <Suspense fallback={null}><ResultPreview language={language} /></Suspense>}
        <SafetyTips copy={copy} />
      </main>
      <Footer copy={copy} />
    </>
  );
}
