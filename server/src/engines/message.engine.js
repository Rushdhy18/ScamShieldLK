import { extractEmbeddedUrls } from "../utils/url.utils.js";
import { MAX_MESSAGE_LENGTH, normalizeMessage } from "../utils/text.utils.js";
import { analyzeUrlRules } from "./url.engine.js";
import { makeFinding } from "./findings.js";

const directive = String.raw`(?:share|send|reply\s+(?:with|using)|provide|give|submit|enter|type|disclose|tell\s+us|upload|reveal|forward|confirm)`;
const leadIn = String.raw`(?:(?:me|us|the|your|a|an|current|new|latest|valid|personal|full|with|\d{1,2}[- ]digit)\s+){0,4}`;
const otp = String.raw`(?:otp(?:s)?|one[- ]time (?:password|passcode|code)|(?:verification|security|authentication) code)`;
const password = String.raw`(?:(?:(?:login|account|banking)\s+)?(?:passwords?|pins?)|(?:login|account|banking) credentials)`;
const personal = String.raw`(?:(?:bank(?:ing)?|bank account|payment card|credit card|debit card|card) (?:number|details)|(?:national |personal )?id(?:entity)? (?:number|details|card)|passport (?:number|details)|cvv)`;

function requestPattern(subject) {
  return new RegExp(String.raw`\b(?:${directive}\s+${leadIn}|what(?:'s| is) (?:the|your) )${subject}\b`, "g");
}

const disclosurePatterns = [
  ["otp_request", requestPattern(otp)],
  ["password_request", requestPattern(password)],
  ["sensitive_information_request", requestPattern(personal)],
];
const protectivePrefix = /\b(?:never|do not|don't|must not|should not|not to|avoid|without)\b[^,;]{0,60}$/;
const conditionalAdvice = /^(?:\s*(?:security (?:tip|notice)[: ,]*)?)if (?:anyone|someone|a caller|a (?:text|message)|you are asked)\b/;
const pressure = /\b(?:act (?:now|immediately)|final warning|limited time|respond (?:now|immediately)|within (?:the next )?\d{1,3} (?:minutes?|hours?)|(?:account|service) (?:will be |may be |is being )?(?:closed|suspended|blocked)|(?:today|now) or (?:lose|forfeit))\b/;
const job = /\b(?:recruit(?:ment|er)?|job|employment|salary|hiring|work from home|vacancy)\b/;
const prize = /\b(?:you(?:'ve| have)? won|you are (?:the |a )?winner|claim (?:your |the )?(?:prize|reward|winnings)|lottery|giveaway|jackpot)\b/;
const reward = /\b(?:prize|reward|giveaway|jackpot|lottery|winnings)\b/;
const shopping = /\b(?:shop(?:ping)?|seller|order|purchase|discount|sale|listing|item|marketplace)\b/;
const financial = /\b(?:invest(?:ment|ing)?|loan|crypto(?:currency)?|trading|guaranteed returns?)\b/;
const upfront = /\b(?:(?:pay|send|deposit|transfer)\s+(?:(?:us|a|an|the|your|small|refundable)\s+){0,4}(?:(?:up[- ]?front|advance|recruitment|registration|processing|activation|release|handling|training) (?:fee|payment|deposit)|(?:deposit|fee|payment) (?:up[- ]?front|in advance)|fee to (?:claim|start|apply|unlock|release))|(?:up[- ]?front|advance|recruitment|registration|processing|activation|release|handling|training) fee (?:is )?(?:required|due)|(?:job|prize|loan) (?:requires|needs) (?:an? )?(?:up[- ]?front|advance|registration|processing) fee)\b/;
const implausible = /\b(?:guaranteed (?:profit|returns?|income)|(?:double|triple) your money|earn (?:thousands|millions) (?:a|per) (?:day|week)|no[- ]risk returns?|(?:9[5-9]|100)%\s*(?:off|discount))\b/i;
const linkRequest = /\b(?:click|tap|follow|open|use)\s+(?:(?:this|the|our|your|a|on)\s+){0,3}link\b/;
const trustedOrganisation = /\b(?:bank|government|police|tax office|postal service|delivery (?:service|company)|courier|customs|official support)\b/;
const claimedAuthority = /\b(?:from (?:the |your )?|this is (?:the |your )?|on behalf of (?:the |your )?|official )/;
const secrecy = /\b(?:do not tell anyone|don't tell anyone|keep this (?:secret|between us)|bypass (?:the )?(?:security|verification)|ignore (?:the )?security warnings?)\b/;

const nativeRules = [
  {
    script: /\p{Script=Sinhala}/u,
    protective: /(?:නොදෙන්න|එවන්න එපා|බෙදා නොගන්න|හෙළි නොකරන්න)/u,
    otp: /(?:otp|එක් වරක් භාවිත කරන කේතය|සත්‍යාපන කේතය).{0,45}(?:එවන්න|ලබා දෙන්න|බෙදා ගන්න|ඇතුළත් කරන්න|කියන්න)/iu,
    password: /(?:මුරපදය|මුරපද|රහස් අංකය|pin).{0,45}(?:එවන්න|ලබා දෙන්න|බෙදා ගන්න|ඇතුළත් කරන්න|කියන්න)/iu,
    personal: /(?:බැංකු ගිණුම් අංකය|කාඩ්පත් විස්තර|හැඳුනුම්පත් අංකය|cvv).{0,45}(?:එවන්න|ලබා දෙන්න|බෙදා ගන්න|ඇතුළත් කරන්න|කියන්න)/iu,
    urgency: /(?:දැන්ම ක්‍රියා කරන්න|වහාම ක්‍රියා කරන්න|අවසන් අනතුරු ඇඟවීම|ගිණුම (?:අත්හිටුවනු|වසා) ලැබේ)/u,
    payment: /(?:ගාස්තුවක්|මුදල්|අත්තිකාරම් මුදලක්).{0,35}(?:ගෙවන්න|එවන්න|තැන්පත් කරන්න)/u,
    prize: /(?:ත්‍යාගයක් දිනා|ජයග්‍රාහකයා|ලොතරැයි|ත්‍යාගය ලබා)/u,
    job: /(?:රැකියාව|රැකියා අවස්ථාව|බඳවා ගැනීම)/u,
    financial: /(?:ආයෝජනය|ණය මුදල|ක්‍රිප්ටෝ)/u,
    link: /(?:සබැඳිය|ලින්ක් එක).{0,25}(?:ක්ලික් කරන්න|විවෘත කරන්න)/u,
  },
  {
    script: /\p{Script=Tamil}/u,
    protective: /(?:பகிர வேண்டாம்|அனுப்ப வேண்டாம்|வழங்க வேண்டாம்|வெளியிட வேண்டாம்)/u,
    otp: /(?:otp|ஓடிபி|ஒருமுறை கடவுக்குறியீடு|சரிபார்ப்பு குறியீடு).{0,45}(?:அனுப்புங்கள்|பகிருங்கள்|வழங்குங்கள்|உள்ளிடுங்கள்|சொல்லுங்கள்)/iu,
    password: /(?:கடவுச்சொல்|ரகசிய எண்|pin).{0,45}(?:அனுப்புங்கள்|பகிருங்கள்|வழங்குங்கள்|உள்ளிடுங்கள்|சொல்லுங்கள்)/iu,
    personal: /(?:வங்கி கணக்கு எண்|அட்டை விவரங்கள்|அடையாள அட்டை எண்|cvv).{0,45}(?:அனுப்புங்கள்|பகிருங்கள்|வழங்குங்கள்|உள்ளிடுங்கள்|சொல்லுங்கள்)/iu,
    urgency: /(?:உடனே செயல்படுங்கள்|இப்போதே செயல்படுங்கள்|இறுதி எச்சரிக்கை|கணக்கு (?:முடக்கப்படும்|மூடப்படும்))/u,
    payment: /(?:கட்டணம்|பணம்|முன்பணம்).{0,35}(?:செலுத்துங்கள்|அனுப்புங்கள்|வைப்பிடுங்கள்)/u,
    prize: /(?:பரிசு வென்ற|வெற்றியாளர்|லாட்டரி|பரிசைப் பெற)/u,
    job: /(?:வேலை வாய்ப்பு|வேலை|ஆட்சேர்ப்பு)/u,
    financial: /(?:முதலீடு|கடன்|கிரிப்டோ)/u,
    link: /(?:இணைப்பு|லிங்க்).{0,25}(?:கிளிக் செய்யுங்கள்|திறக்குங்கள்)/u,
  },
];

function hasActiveMatch(clause, pattern) {
  if (conditionalAdvice.test(clause)) return false;
  // Check the words before each occurrence so that separate requests remain visible.
  for (const match of clause.matchAll(pattern)) {
    if (!protectivePrefix.test(clause.slice(Math.max(0, match.index - 64), match.index))) return true;
  }
  return false;
}

function supportedPayment(clause) {
  const pattern = new RegExp(upfront.source, "g");
  return hasActiveMatch(clause, pattern);
}

function enoughEnglishText(text) {
  return (text.match(/\b[a-z]{2,}\b/g)?.length ?? 0) >= 4 &&
    /\b(?:a|an|and|the|you|your|me|we|our|is|are|was|has|have|will|to|at|for|in|on|with|this|that|can|please)\b/.test(text);
}

function enoughSupportedText(text) {
  if (enoughEnglishText(text)) return true;
  return nativeRules.some(({ script }) => {
    const words = text.split(/\s+/u).filter((word) => script.test(word));
    const letters = words.join("").match(/\p{Letter}/gu)?.length ?? 0;
    return words.length >= 3 && letters >= 8;
  });
}

export function analyzeMessageRules(message) {
  if (typeof message !== "string" || message.length > MAX_MESSAGE_LENGTH) {
    return { findings: [], suggestedCategory: "unknown", hasSufficientEvidence: false };
  }

  const embedded = extractEmbeddedUrls(message);
  const text = normalizeMessage(embedded.text);
  const clauses = text.split(/[.!?;\r\n]+|\b(?:but|however)\b/);
  const findings = new Map();
  const add = (code) => findings.set(code, makeFinding(code));
  const nativeContext = { urgency: false, payment: false, prize: false, job: false, financial: false, link: false };
  for (const clause of clauses) {
    for (const [code, pattern] of disclosurePatterns) {
      if (hasActiveMatch(clause, pattern)) add(code);
    }
    for (const rules of nativeRules) {
      if (!rules.script.test(clause)) continue;
      const protective = rules.protective.test(clause);
      if (!protective && rules.otp.test(clause)) add("otp_request");
      if (!protective && rules.password.test(clause)) add("password_request");
      if (!protective && rules.personal.test(clause)) add("sensitive_information_request");
      for (const key of Object.keys(nativeContext)) {
        if (!protective && rules[key].test(clause)) nativeContext[key] = true;
      }
    }
  }

  const pressed = pressure.test(text) || nativeContext.urgency;
  if (pressed) add("urgency");
  if (secrecy.test(text)) add("social_engineering");

  const asksForSecret = findings.has("otp_request") || findings.has("password_request");
  const asksForDetails = findings.has("sensitive_information_request");
  const asksForPayment = clauses.some(supportedPayment) || nativeContext.payment;
  const asksForLink = linkRequest.test(text) || nativeContext.link;
  const jobContext = job.test(text) || nativeContext.job;
  const prizeContext = prize.test(text) || nativeContext.prize || (reward.test(text) && asksForPayment);
  const shoppingContext = shopping.test(text);
  const financialContext = financial.test(text) || nativeContext.financial;
  const extraordinaryOffer = implausible.test(text);

  const advance = asksForPayment && (jobContext || prizeContext || financialContext ||
    (shoppingContext && (extraordinaryOffer || pressed)));
  if (advance) add("advance_payment");
  if ((prizeContext && (advance || asksForDetails || asksForSecret || asksForLink || pressed)) ||
      (extraordinaryOffer && (financialContext || shoppingContext || jobContext))) add("unrealistic_reward");

  let riskyLink = false;
  for (const url of embedded.urls) {
    const result = analyzeUrlRules(url);
    if (result.suggestedCategory === "malicious_link") riskyLink = true;
    for (const finding of result.findings) findings.set(finding.code, finding);
  }

  const suspiciousAuthority = trustedOrganisation.test(text) && claimedAuthority.test(text) &&
    (asksForSecret || asksForDetails || (pressed && (asksForLink || riskyLink)));
  if (suspiciousAuthority) add("impersonation");

  // Contextual offer categories take precedence over broader categories.
  let suggestedCategory = "unknown";
  if (jobContext && (advance || asksForDetails || asksForSecret || extraordinaryOffer)) suggestedCategory = "fake_job";
  else if (prizeContext && findings.has("unrealistic_reward")) suggestedCategory = "lottery_prize";
  else if (financialContext && (advance || extraordinaryOffer)) suggestedCategory = "financial_scam";
  else if (shoppingContext && (advance || (extraordinaryOffer && (asksForLink || pressed)))) suggestedCategory = "shopping_scam";
  else if (asksForSecret || (asksForDetails && (asksForLink || suspiciousAuthority))) suggestedCategory = "phishing";
  else if (suspiciousAuthority) suggestedCategory = "impersonation";
  else if (riskyLink) suggestedCategory = "malicious_link";
  else if (findings.has("social_engineering")) suggestedCategory = "social_engineering";

  return {
    findings: [...findings.values()],
    suggestedCategory,
    hasSufficientEvidence: findings.size > 0 || enoughSupportedText(text),
  };
}
