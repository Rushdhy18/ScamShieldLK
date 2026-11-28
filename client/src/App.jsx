import { lazy, Suspense, useState } from "react";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import HeroSection from "./components/home/HeroSection.jsx";
import SafetyTips from "./components/home/SafetyTips.jsx";
import Scanner from "./components/scanner/Scanner.jsx";
import { useAnalysis } from "./hooks/useAnalysis.js";

const ResultPreview = import.meta.env.DEV ? lazy(() => import("./dev/ResultPreview.jsx")) : null;

export default function App() {
  const [language, setLanguage] = useState("en");
  const analysis = useAnalysis();

  function changeLanguage(next) {
    analysis.reset();
    setLanguage(next);
  }

  return (
    <>
      <a href="#scanner" className="skip-link">Skip to scanner</a>
      <Header language={language} onLanguage={changeLanguage} />
      <main>
        <HeroSection />
        <Scanner language={language} analysis={analysis} />
        {ResultPreview && <Suspense fallback={null}><ResultPreview language={language} /></Suspense>}
        <SafetyTips />
      </main>
      <Footer />
    </>
  );
}
