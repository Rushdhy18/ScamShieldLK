# Internal engine contracts

These interfaces are for later phases. Phase 02 provides shared schemas and `getRiskLevel(score)`.

## Deterministic rules

Implement `analyzeMessageRules(message)` and `analyzeUrlRules(url)` against validated inputs. Both return:

```js
{
  findings: [{ code, severity, title, description }],
  suggestedCategory,
  hasSufficientEvidence
}
```

Use supported warning codes, severities and scam categories. Use `unknown` when category evidence is insufficient. Titles and descriptions may be localization keys within the rule engine. Localize them before building the public response. Findings must be deterministic and grounded in submitted content, with no external network access. A future internal evidence field may carry a privacy safe excerpt after redaction. The Phase 02 response and Gemini schemas omit excerpts.

## Gemini service

The planned async function is `analyzeWithGemini({ scanType, content, language })`. It returns a result checked by `geminiResultSchema`:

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

The planned function is `aggregateRiskAssessment({ scanType, ruleResult, aiResult, language })`. An absent or invalid AI result is represented as unavailable to the aggregator. The aggregator prepares the final assessment for the Express application and uses `getRiskLevel` for the level.

- Merge duplicate warning codes before scoring. Assign `rules`, `ai` or `both` based on which validated findings contributed. Preserve serious deterministic warnings even when AI disagrees.
- Discard unsupported AI findings by rejecting invalid provider output or handling them safely before aggregation. Ground warning descriptions in the submitted content.
- Use `hybrid` when both engines contribute usable analysis. When AI fails and rules produce a usable assessment, return HTTP 200 with `rule_based`. When neither engine can produce a usable assessment, return HTTP 503.
- If the available analysis completes without enough evidence to estimate risk, use `null` and `unknown`. Preserve the actual explanation language if translation falls back.

### Proposed scoring policy

Phase 04 should test and refine these starting weights.

| Finding severity | Points |
| --- | ---: |
| `low` | 10 |
| `medium` | 20 |
| `high` | 40 |

Score unique codes and cap the total at 100. Explicit requests for OTPs or passwords in a suspicious context may trigger a deterministic minimum of 75. A mere mention of OTPs or passwords does not trigger the minimum. AI findings alone cannot trigger that override. The score is a heuristic indicator. Even a low result cannot guarantee safety.

`getRiskLevel(score)` maps valid scores to the [published thresholds](API_CONTRACT.md#risk-and-language) and throws `RangeError` for invalid values. The threshold utility does not calculate a score.
