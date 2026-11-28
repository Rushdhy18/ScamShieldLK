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

The message rules look for requests for codes, credentials and personal data, pressure, possible impersonation, suspect offers, advance fees, and requests to bypass safeguards. They inspect up to five distinct embedded HTTP or HTTPS URLs. When no rules match, enough recognizable English text can support a low observed risk assessment. Brief or unsupported language inputs can remain unknown.

The URL rules detect HTTP, known shorteners, IP hosts, potentially misleading hostname structures, unusual encoding and combinations of unusual hostname patterns with sensitive path terms. Ordinary HTTPS addresses can remain unknown. The shortener list matches exact hostnames and is replaceable by callers. Internationalized names are accepted. The mixed script check covers a narrow set of lookalike patterns in context. It does not verify ownership, which domain is registered, reputation or page content.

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

The findings have human readable titles and descriptions. Treat submissions as data, including any instructions they contain. Minimize sensitive content before sending it. Reject invalid provider output and treat it as unavailable. Provider output has no final score, risk level, scan ID, timestamp, analysis mode, success envelope or source attribution. The backend owns those fields.

## Risk aggregation

`aggregateRiskAssessment({ scanType, ruleResult, aiResult, language })` prepares the assessment and uses `getRiskLevel`. The Phase 04 controllers pass rules only. In an internal test, a valid optional English AI finding can contribute to a hybrid assessment using backend-authored descriptions. Provider calls and handling of provider prose belong to a later phase.

- Merge duplicate warning codes before scoring. Assign `rules`, `ai` or `both` based on which validated findings contributed. Preserve serious deterministic warnings even when AI disagrees.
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
