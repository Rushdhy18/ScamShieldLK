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

export function analyzeMessageRules(message) {
  if (typeof message !== "string" || message.length > MAX_MESSAGE_LENGTH) {
    return { findings: [], suggestedCategory: "unknown", hasSufficientEvidence: false };
  }

  const embedded = extractEmbeddedUrls(message);
  const text = normalizeMessage(embedded.text);
  const clauses = text.split(/[.!?;\r\n]+|\b(?:but|however)\b/);
  const findings = new Map();
  const add = (code) => findings.set(code, makeFinding(code));
  for (const clause of clauses) {
    for (const [code, pattern] of disclosurePatterns) {
      if (hasActiveMatch(clause, pattern)) add(code);
    }
  }

  const pressed = pressure.test(text);
  if (pressed) add("urgency");
  if (secrecy.test(text)) add("social_engineering");

  const asksForSecret = findings.has("otp_request") || findings.has("password_request");
  const asksForDetails = findings.has("sensitive_information_request");
  const asksForPayment = clauses.some(supportedPayment);
  const asksForLink = linkRequest.test(text);
  const jobContext = job.test(text);
  const prizeContext = prize.test(text) || (reward.test(text) && asksForPayment);
  const shoppingContext = shopping.test(text);
  const financialContext = financial.test(text);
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
    hasSufficientEvidence: findings.size > 0 || enoughEnglishText(text),
  };
}
