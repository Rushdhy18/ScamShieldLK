# Phase 08 test report

## Objective and environment

Review the scanner's reliability, security and privacy before presentation. Tested base commit `7bc43c3` with the Phase 08 working changes on `main`, on 28 November 2026. Windows, PowerShell, Node.js 24.19.0, npm 11.17.0, Vitest 4.1.12 and local headless Microsoft Edge were used.

## Commands and results

| Check | Observed result |
| --- | --- |
| Baseline `npm run test` | 10 files passed, 223 tests passed, 0 failed, 0 skipped, 2.53 seconds |
| Baseline `npm run build` | Passed, Vite build 1.56 seconds |
| Final `npm run test` | 11 files passed, 237 tests passed, 0 failed, 0 skipped, 1.64 seconds |
| Final `npm run build` | Passed, Vite build 1.48 seconds |
| `npm audit --omit=dev --json` | 0 production vulnerabilities reported |
| `git diff --check` | Passed |

The audit required approved network access after the sandbox attempt failed. No dependency changes were made. Ordinary tests use provider mocks, explicit disabled-AI overrides or fictional SDK transport fixtures. No real provider requests were made.

## Fixed defects

| Priority | Root cause | Fix and evidence |
| --- | --- | --- |
| P2 | The frontend passed an empty message dictionary into error classification, discarding network, timeout and provider error codes | Extracted the error-code selection into a utility using the known error dictionary. Added regression tests and verified the useful connection error in Edge. |
| P2 | Translation lookup read inherited object properties as if they were translation keys | Required own properties at each lookup step. Regression tests cover constructor and prototype paths. |

No P0 or P1 defect was identified in the checks performed. This is a bounded review rather than an exhaustive assurance.

## Automated functional and security evidence

The existing suite covers message contexts, ordinary payment and urgent meeting reminders, protective security advice, repeated indicators, bounded URL extraction, Unicode, API input limits, malformed JSON and exact risk boundaries. It also covers deterministic critical overrides, score capping, deduplication, supported AI evidence and localized reports.

The added suite checks embedded instructions asking for zero scores or safe classification while requesting credentials. Deterministic warnings survive. It checks fictional code, password and query-value redaction. Loopback and private IPv4/IPv6 URL inputs are parsed while fetch and DNS functions are guarded against calls. All return valid rules-only assessments.

Existing mocked Gemini tests cover unavailable configuration, authentication, permissions, quota errors, timeouts, malformed JSON, sensitive or unsupported output, unsafe advice and mismatched language. Tests verify trusted instructions stay separate, tools are absent, scores stay backend-owned, retries are disabled and transport cancellation is bounded. These tests do not establish immunity to prompt injection.

Helmet, strict Zod validation, body size limits, peer-based rate limits, sanitized API errors and no-store response headers remain in place. The API quota tests use isolated application instances. No permissive CORS middleware was found.

## Browser verification

A temporary Edge profile exercised the current development application through Vite at port 5177 with Express at port 5071 and Gemini disabled. The earlier default-port process remained separate. The temporary browser was closed and the verification script removed from the workspace.

| Scenario | Expected | Observed |
| --- | --- | --- |
| English, Sinhala and Tamil at 375, 768, 1024 and 1440 pixels | No horizontal overflow | All 12 combinations passed |
| Fictional message `Send your OTP.` in all three report languages | 75 points and translated warning text | Passed |
| Interface language changes | Input and report's original language preserved without a scan | Passed |
| Reload after selecting English | Saved valid language restored | Passed |
| Harmless image-tag and script-tag text | Remain input text, no execution or submitted-host request | Passed |
| Ordinary reserved HTTPS address | Unknown risk and no zero score | Passed |
| Controlled browser connection failure | Specific connection error | Passed |

The browser performed consecutive scans. Existing tests and implementation inspection cover stale-result cancellation and duplicate submission prevention. Phase 08 did not repeat the full prior stale-response browser scenario.

## Privacy and credentials

The inspected application stores only the validated language preference in localStorage. Messages and reports remain in component memory. The server startup log contains only its listening port. No application input logging or telemetry path was found. React renders report text through normal text interpolation. No dangerouslySetInnerHTML use was found.

The privacy notice appears before submission and discloses Gemini processing. Redaction removes common codes, assigned secrets, identifiers and URL query values before provider transmission. Redaction remains best effort, particularly for unusual formats and names.

A pattern scan of every reachable Git revision and the built client produced zero candidate credential files. Only the placeholder environment example is tracked, and `server/.env` is ignored. Neither a server environment file nor a process Gemini key was present during this review. Pattern scans can miss unfamiliar secret formats.

## Measured local performance

Single sequential requests through the local Vite proxy, including response-body parsing, measured with Node's performance clock.

| Request | Status and result | Elapsed |
| --- | --- | --- |
| Health | HTTP 200 | 73.75 ms |
| Fictional OTP message, Sinhala | HTTP 200, rule_based, 75 points | 15.05 ms |
| Documentation IP URL, Tamil | HTTP 200, rule_based, 30 points | 10.13 ms |

These are individual local observations, not benchmarks or service guarantees. The health call included initial connection setup. Mocked timeout tests verify fallback at a configured 100 ms deadline, but a separate fallback latency benchmark was not taken. No live hybrid latency was measured. The browser scan timeout is 68 seconds, exceeding the maximum supported provider deadline of 60 seconds.

## Remaining verification and readiness

Live Gemini message, URL and non-English requests remain pending because credentials were unavailable. The unchanged provider implementation was reviewed using repository contracts and existing mock evidence. No paid request or credential modification occurred.

Native Sinhala and Tamil review, screen-reader interaction, a complete keyboard-only journey, contrast measurement and increased-zoom checks remain pending. No accessibility certification is claimed. The viewport checks establish overflow behavior and do not establish native-script typography quality. Deterministic Sinhala and Tamil detection coverage remains limited despite translated reports.

The local rules demonstration and mocked hybrid regression suite pass. Presentation with a live Gemini claim requires a successful real provider response contributing an accepted finding. The current evidence supports the local rules demonstration with the limitations above.

## Final hackathon feature verification

On 28 November 2026, `npm run test` passed 13 files and 261 tests with no failures. Added deterministic tests cover registration, duplicate rejection, login failure and success, session lookup, logout invalidation, cross-site rejection and the absence of plaintext password storage. URL regressions cover ordinary HTTPS and combined HTTP/IP risk. Sinhala and Tamil regressions cover credential, sensitive-information and advance-payment requests plus protective wording. Screenshot tests cover a mocked valid multimodal response, signature and MIME mismatch, missing and oversized input, invalid provider output, disabled Gemini and shared response-schema validation. Recovery tests cover merged selections, urgent ordering and duplicate removal.

`npm run build` completed successfully with Vite 7.3.8. The final observed bundle contained 297.81 kB JavaScript (90.69 kB gzip) and 21.89 kB CSS (5.82 kB gzip). A production server on an isolated local port verified the entry page, CSP, health, rules-only message and URL scanning, registration, authenticated session lookup, logout and disabled-Gemini screenshot fallback. Headless Edge passed nine responsive/language combinations at 375, 768 and 1440 pixels and verified the login form, registration form and recovery-plan generation. No live Gemini request was made.
