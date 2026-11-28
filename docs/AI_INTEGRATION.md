# Gemini integration

The message and URL scanners call the server-side Gemini service after local analysis. The standalone smoke command remains available for checking a configured provider independently.

## SDK and configuration

The service uses `@google/genai` 1.52.0 with `client.interactions.create`, the Gemini Developer API and the documented `Api-Revision: 2026-05-20` response format. The SDK passes this API revision through even though its bundled response types predate the current `steps` array. The service reads completed text from `output_text` or from text parts in the last `model_output` step. It also accepts the same API's text `outputs` array from older response shapes. [Structured output](https://ai.google.dev/gemini-api/docs/structured-output) · [Interactions reference](https://aistudio.google.com/api-reference/interactions-api/create-interaction)

| Server setting | Description |
| --- | --- |
| `GEMINI_API_KEY` | Use a private project key in the ignored `server/.env` or process environment. |
| `GEMINI_MODEL` | Required when enabled. Start with `gemini-4-hydrogen`. `gemini-3.8-flash` is a documented alternative. |
| `GEMINI_ENABLED` | Only `true` enables calls. The example leaves this disabled. |
| `GEMINI_TIMEOUT_MS` | Whole request deadline in milliseconds. Accepts 100–60000 and defaults to 12000. |

Google documents both model IDs. Availability, quotas and costs depend on the project, account and model. Account access requires a successful live smoke test. [Google's model catalog](https://ai.google.dev/gemini-api/docs/models)

## Service and trust boundaries

`analyzeWithGemini({ scanType, content, language })` validates its arguments against the shared input contracts and constructs the SDK client on demand. The provider schema derives from `geminiResultSchema`. The service parses and checks required fields, allowed identifiers, lengths, evidence consistency, duplicate codes, and additional fields with local validation. The provider response does not carry final scores, scan IDs, timestamps, modes or source attribution.

The system instruction stays separate from user data. The request carries a JSON object with the scan type and minimized content. The service sends one stateless request with interaction storage disabled, no tools and no automatic retry. The request deadline aborts the SDK transport. Client cancellation does not guarantee that Google stops work or charging after accepting the request. [Interactions storage](https://aistudio.google.com/docs/interactions-overview#data-storage-retention)

The service returns validated findings or throws `GeminiUnavailableError` with a safe reason. Examples include `disabled`, `missing_api_key`, `invalid_model_configuration`, `model_unavailable`, `authentication`, `permission_denied`, `quota_or_rate_limit`, `network`, `timeout`, `safety_blocked`, `empty_response`, `invalid_json`, and `invalid_output`. SDK logging above warning level blocks requests. Public callers should use local rules after an unavailable result and avoid exposing provider details.

## Privacy and language

- Message redaction masks common credential, contact, identifier and token patterns while keeping the surrounding context. Requests with private key material, labelled recovery data or malformed links that cannot be minimized are skipped.
- URL data includes the scheme, hostname where appropriate, allowlisted path words, and structural flags. Unknown path segments, query names and values, fragments, user info, and IP values are withheld. URL syntax is processed locally without contacting the site. Direct analysis requests also retain the shared rejection of URLs containing credentials.
- The service checks returned prose for obvious sensitive data and echoed links. The application does not record original or sanitized submissions. Relevant sanitized data goes to an external provider. Provider processing and retention depend on Google's terms and the account configuration. [Gemini API terms](https://ai.google.dev/gemini-api/terms)
- Redaction is best effort. Names, unusual identifiers, and secrets written in unrecognized formats may survive. Avoid sending sensitive real content. Gemini can misread evidence, and structured JSON does not establish factual accuracy or guarantee safety.
- Explanations can be requested in English (`en`), Sinhala (`si`), and Tamil (`ta`). The service requires the requested language code and checks the script of each explanation. Script checks catch obvious mismatches but cannot measure translation quality or distinguish every language that shares a script. Native review remains necessary.

## Verification

Run `npm run test` and `npm run build` from the repository root. Tests use provider mocks and stub the installed SDK's HTTP transport. They exercise serialization, authentication placement, cancellation, retry policy, redaction, output validation and language handling without contacting Google. These tests do not establish live model behavior or immunity to prompt injection. Codex assisted with implementation and test development.

For one live request, set `GEMINI_ENABLED=true` and configure a private key and model locally. Do not paste credentials into commands or chat. Each invocation uses one fictional example:

```sh
npm run smoke:gemini -- en banking
npm run smoke:gemini -- si prize
npm run smoke:gemini -- ta prize
npm run smoke:gemini -- en ordinary
npm run smoke:gemini -- en url
```

The command reports configured model, safe status, elapsed time, validation, and the validated language, findings and recommendations. It exits nonzero on failure. No live test result is implied by a mocked test.

## Scanner integration

The scanner asks for an evidence index for each finding. The index identifies a redacted sentence or one URL's structural metadata. Up to 64 sentences and five embedded addresses can be sent for a message. The local engine still checks the full validated submission. The server checks the cited indicator, selects the public wording in the requested language and attributes each finding. Only accepted contributions produce a hybrid report. Unsupported interpretations, including suggestions based on details withheld by redaction, can be missed. Native review of Sinhala and Tamil wording remains necessary.

The scanner was exercised in Edge against Express with Gemini disabled and against a mocked provider with the production frontend bundle. The integration suite also checks privacy, accepted and discarded evidence, provider timeouts and quota errors. Live hybrid verification remains pending without configured credentials. To verify a real hybrid report, enable the provider, restart the server, submit the fictional message `Send your OTP.`, then inspect the report's mode and warning sources. A successful provider request can still produce a rules-only report if no cited finding passes validation.
