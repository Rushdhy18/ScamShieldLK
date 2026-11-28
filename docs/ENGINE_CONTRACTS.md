# Internal engine contracts

Phase 04 implements the deterministic rules, aggregation and response validation using the Phase 02 schemas and `getRiskLevel(score)`.

## Deterministic rules

`analyzeMessageRules(message)` and `analyzeUrlRules(url)` both return:

```js
{
  findings: [{ code, severity, title, description }],
  suggestedCategory,
  hasSufficientEvidence
}
```

The message rules look for requests for codes, credentials and personal data, pressure, possible impersonation, suspect offers, advance fees, and requests to bypass safeguards. They include deterministic English, Sinhala and Tamil patterns and inspect up to five distinct embedded HTTP or HTTPS URLs. When no rules match, enough recognizable text in one of those languages can support a low observed risk assessment. Brief or unsupported inputs can remain unknown.

The URL rules detect HTTP, known shorteners, IP hosts, potentially misleading hostname structures, unusual encoding and combinations of unusual hostname patterns with sensitive path terms. A valid ordinary HTTPS address has enough syntax evidence for a low observed risk result; an insecure HTTP address receives a high-risk floor because its connection lacks HTTPS protection. The shortener list matches exact hostnames and is replaceable by callers. Internationalized names are accepted. The mixed script check covers a narrow set of lookalike patterns in context. It does not verify ownership, which domain is registered, reputation or page content.

Offer categories use deterministic precedence in the order job, prize, financial and shopping. Credential requests, possible impersonation, suspicious links and social engineering supply broader categories when the offer categories lack support. Results omit raw excerpts and use English finding descriptions. The engines perform no network requests.

## Gemini service

The standalone async function is `analyzeWithGemini({ scanType, content, language })`. It returns a result checked by `geminiResultSchema` or throws `GeminiUnavailableError`. See the [integration guide](AI_INTEGRATION.md) for configuration, privacy and smoke tests:

```js
{
  findings: [{ code, severity, title, description }],
  suggestedCategory,
  summary,
  recommendations,
  language,
  hasSufficientEvidence
}
```

The findings have human readable titles and descriptions. For scanner use, the orchestrator passes a second argument `{ withEvidence: true }`. In this mode the provider indexes a server-prepared array of minimized evidence. The service strips and validates those indices and returns `{ result, citations }`, where `result` follows the same schema and `citations` is a private map from warning code to the referenced item. The backend owns the score, risk level, scan ID, timestamp, analysis mode and sources.

## Risk aggregation

`aggregateRiskAssessment({ scanType, ruleResult, aiResult, citations, language })` prepares the assessment and uses `getRiskLevel`. Both controllers call `analyzeContent({ scanType, content, language })`. The orchestrator runs the rules, attempts Gemini, and passes available evidence into aggregation and response validation.

- Validate each model claim against its cited sentence or URL structure. A rule warning gets `both` when the cited item supports that specific indicator. The existing rule check runs on visible fields. A narrowly recognized contextual request can earn `ai` when Gemini identifies it and the local engine did not report it. Unsupported suggestions are dropped. The score counts merged indicators once and keeps the rule severity for corroborated warnings.
- Preserve a specific rule category. An accepted credential finding may refine a broad social-engineering category to phishing. AI-only categories must be supported by accepted findings. The public summary and descriptions use the English catalog. Additional model recommendations are limited to approved wording tied to the report's indicators and are deduplicated with local advice.
- Discard unsupported AI findings by rejecting invalid provider output or handling them safely before aggregation. Ground warning descriptions in the submitted content.
- Use `hybrid` when both engines contribute usable analysis. When AI fails and rules produce a usable assessment, return HTTP 200 with `rule_based`. When neither engine can produce a usable assessment, return HTTP 503.
- If the available analysis completes without enough evidence to estimate risk, use `null` and `unknown`. Preserve the actual explanation language if translation falls back.

### Scoring policy

| Finding severity | Points |
| --- | ---: |
| `low` | 10 |
| `medium` | 20 |
| `high` | 40 |

Score unique codes and cap the total at 100. Credential disclosure codes, overlapping hostname signals and alternate IP encodings each contribute the strongest weight in their group. A broad link warning yields to more specific findings. Explicit deterministic requests for OTPs or passwords trigger a minimum of 75. Mentions, protective advice and AI findings alone do not trigger that override. The score is a heuristic indicator. Even a low result cannot guarantee safety.

`getRiskLevel(score)` maps valid scores to the [published thresholds](API_CONTRACT.md#risk-and-language) and throws `RangeError` for invalid values. The threshold utility does not calculate a score.
