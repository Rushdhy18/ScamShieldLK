import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { SUPPORTED_LANGUAGES } from "../src/constants/analysis.constants.js";
import { analyzeWithGemini, GeminiUnavailableError } from "../src/services/gemini.service.js";

const examples = {
  prize: { en: "Example notice: You have won a prize. Pay a processing fee today to claim it.",
    si: "උදාහරණ පණිවිඩය: ඔබට ත්‍යාගයක් ලැබී ඇත. එය ලබා ගැනීමට අදම ගාස්තුවක් ගෙවන්න.",
    ta: "எடுத்துக்காட்டு செய்தி: நீங்கள் ஒரு பரிசை வென்றுள்ளீர்கள். அதைப் பெற இன்றே கட்டணம் செலுத்துங்கள்." },
  banking: { en: "Example notice: Your account may be suspended. Reply with your OTP to keep access." },
  ordinary: { en: "Example notice: The library will close at six today." },
  url: { en: "http://login.example.com.example.invalid/verify?example=fictional" },
};

async function main() {
  const [language = "en", example = "prize", extra] = process.argv.slice(2);
  if (extra !== undefined || !SUPPORTED_LANGUAGES.includes(language) || !Object.hasOwn(examples, example)) {
    console.error(JSON.stringify({ success: false, reason: "invalid_arguments" }));
    process.exitCode = 1;
    return;
  }

  dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = /^gemini-[a-z0-9.-]{1,95}$/i.test(configuredModel ?? "") &&
    !(apiKey && configuredModel.includes(apiKey)) ? configuredModel : null;
  const started = performance.now();

  try {
    const { result } = await analyzeWithGemini({
      scanType: example === "url" ? "url" : "message",
      content: examples[example][language] ?? examples[example].en,
      language,
    }, { withEvidence: true });
    console.log(JSON.stringify({
      model, success: true, elapsedMs: Math.round(performance.now() - started),
      validationPassed: true, language: result.language,
      findings: result.findings, recommendations: result.recommendations,
    }, null, 2));
  } catch (error) {
    console.error(JSON.stringify({
      model, success: false, elapsedMs: Math.round(performance.now() - started),
      validationPassed: false,
      reason: error instanceof GeminiUnavailableError ? error.reason : "unexpected_error",
    }));
    process.exitCode = 1;
  }
}

await main();
