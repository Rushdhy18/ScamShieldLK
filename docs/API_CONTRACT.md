# API contract

The base path is `/api`. In local development, the browser calls it through Vite at `http://localhost:5173`, and Express listens at `http://localhost:5000`. JSON requests use `Content-Type: application/json`.

## GET /api/health

Available now. Returns HTTP 200 with no request body required.

```json
{"status":"ok","service":"ScamShield LK","version":"0.1.0"}
```

## POST /api/analyze/message

Assesses the text of a message or advertisement using local rules and optional Gemini analysis.

```json
{"message":"The library closes at six today.","language":"en"}
```

`message` is a required string. It is trimmed and must be 1 to 5000 characters long after trimming. Empty and whitespace only input is invalid.

## POST /api/analyze/url

Assesses URL patterns locally. When enabled, Gemini can also interpret minimized URL metadata.

```json
{"url":"http://example.org/library","language":"en"}
```

`url` is a required string. It is trimmed and must be at most 2048 characters long after trimming. The URL must parse and include an explicit HTTP or HTTPS scheme and host. Reject malformed URLs, credentials in the authority, whitespace or backslashes inside the URL, and other schemes, including `javascript:`, `file:` and `data:`. Valid syntax does not establish trust. Analysis never visits, fetches, resolves or opens the URL.

Both request bodies reject unknown fields. `language` may be omitted and defaults to `en`. Length limits count JavaScript UTF-16 code units. The analysis API separately caps the encoded JSON body at 64 KiB. The Phase 03 browser form applies a stricter 16 KiB limit.

## Analysis response

These routes use this envelope for HTTP 200. The example is illustrative.

```json
{
  "success": true,
  "data": {
    "scanId": "scan_example",
    "scanType": "url",
    "riskScore": 10,
    "riskLevel": "low",
    "scamCategory": "unknown",
    "summary": "The example library URL uses an unencrypted scheme.",
    "warningSigns": [
      {
        "code": "insecure_protocol",
        "title": "Unencrypted scheme",
        "description": "The URL uses HTTP.",
        "severity": "low",
        "source": "rules"
      }
    ],
    "recommendations": ["Use a trusted HTTPS address if one is available."],
    "language": "en",
    "analysisMode": "rule_based",
    "disclaimer": "This heuristic assessment cannot guarantee safety.",
    "analyzedAt": "2026-11-28T05:30:00Z"
  }
}
```

| Field | Contract |
| --- | --- |
| `scanId` | Backend generated, up to 128 characters |
| `scanType` | `message`, `url` or `screenshot` |
| `riskScore`, `riskLevel` | Integer from 0 to 100 or `null`, paired with the level below |
| `scamCategory` | One of the identifiers below |
| `summary` | Up to 1000 characters |
| `warningSigns` | Up to 20 objects with code, title (120 characters), description (500), severity and source |
| `recommendations` | Up to 10 entries of up to 300 characters |
| `language` | Language actually returned |
| `analysisMode` | `hybrid` or `rule_based` |
| `disclaimer` | Up to 500 characters |
| `analyzedAt` | ISO 8601 date-time with a UTC marker or offset |

Text fields are non-empty after trimming. The arrays may be empty. Warning severity is `low`, `medium` or `high`. Source is `rules`, `ai` or `both`, assigned by the backend. The public response omits raw evidence excerpts. Successful rule based fallback returns HTTP 200 with `analysisMode: "rule_based"`. Use `hybrid` when both engines contribute usable analysis.

## Risk and language

| Heuristic score | Level |
| --- | --- |
| 0–24 | `low` |
| 25–49 | `caution` |
| 50–74 | `elevated` |
| 75–100 | `high` |
| `null` | `unknown` |

Use `null` only with `unknown` when evidence is insufficient to score. A score is a heuristic indicator and cannot establish safety.

The contract supports `en` (English), `si` (Sinhala) and `ta` (Tamil). Machine identifiers stay the same in every language. Both endpoints pass the requested language to Gemini. Deterministic warning text, safety actions, summaries and disclaimers use the requested language. The response identifies the language actually returned. Detection coverage differs from translation coverage.

## Scam categories

`phishing`, `financial_scam`, `fake_job`, `lottery_prize`, `impersonation`, `shopping_scam`, `malicious_link`, `social_engineering`, `other`, `unknown`.

## Warning codes

`urgency`, `sensitive_information_request`, `otp_request`, `password_request`, `unrealistic_reward`, `advance_payment`, `impersonation`, `suspicious_domain`, `shortened_url`, `ip_address_url`, `misleading_subdomain`, `encoded_url`, `insecure_protocol`, `suspicious_link`, `social_engineering`, `other`.

## Errors

| HTTP status | Error code | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid JSON or request fields |
| 400 | `INVALID_URL` | URL fails format validation |
| 404 | `NOT_FOUND` | API route not found |
| 413 | `PAYLOAD_TOO_LARGE` | JSON body exceeds the limit |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected application error |
| 503 | `ANALYSIS_UNAVAILABLE` | Neither engine can provide a usable assessment |

```json
{"success":false,"error":{"code":"NOT_FOUND","message":"Route not found."}}
```

```json
{"success":false,"error":{"code":"INVALID_URL","message":"Please provide a valid HTTP or HTTPS URL."}}
```

Public messages are at most 300 characters. Use the stable code for frontend handling. Keep submissions, provider errors, stack traces and credentials out of responses. The shared browser helper preserves HTTP status and the advertised error code while using its own generic messages.

The message and URL endpoints share a rate limit of 30 requests per peer address in one minute by default, configured with `ANALYSIS_RATE_LIMIT`. The quota uses process memory, and forwarded IP headers do not affect it. Clients routed through the same development proxy can share a quota. When blocked, the API returns a `Retry-After` header. Provider rate limits are handled internally through rule-based fallback. See [security and privacy architecture](ARCHITECTURE.md#security-and-privacy).

## POST /api/analyze/screenshot

Accepts a strict JSON body containing one base64 `imageData` value, its `mimeType` (`image/png`, `image/jpeg` or `image/webp`), a supported `language`, and `confirmed: true`. Decoded images are limited to 3 MB and their binary signature must match the declared type. The route has a separate approximately 4.2 MB JSON parser, a maximum of five requests per peer per minute and a two-request Gemini concurrency bound. Images remain in memory and are never served as files. When Gemini is unavailable, the route returns `ANALYSIS_UNAVAILABLE`; it never fabricates local screenshot results.

## Authentication API

`POST /api/auth/register` accepts `name`, normalized `email` and a 10–128 character password containing a letter and number. `POST /api/auth/login` accepts email and password. `GET /api/auth/me` returns the current public user or `null`, and `POST /api/auth/logout` invalidates the session. Successful authentication uses an expiring HttpOnly, SameSite=Lax session cookie. Accounts and sessions are bounded, in-memory demonstration data and reset when the server restarts.
