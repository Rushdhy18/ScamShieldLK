# System architecture

ScamShield LK uses two npm workspaces. React renders the interface in `client/`, and Express handles requests in `server/`. The browser uses relative `/api` paths. In development, Vite proxies these requests to Express on port 5000.

The health endpoint and both scanners run locally. Gemini is an optional server-side step.

```mermaid
flowchart LR
    UI["React presentation"] --> API["Express validation and orchestration"]
    API --> Rules["Deterministic detection"]
    API --> AI["Gemini service and output validation"]
    AI --> Provider["External Gemini provider"]
    Rules --> Aggregate["Risk aggregation"]
    AI --> Aggregate
    Aggregate --> Response["Response validation"]
    Response --> UI
```

## Request lifecycle

1. The browser collects a message or URL and the preferred language, shows loading state, and submits JSON to the corresponding endpoint.
2. Express enforces the body size limit, validates the strict request schema, trims content and defaults the language to English. Invalid requests receive a public error.
3. The rule engine evaluates text or parsed URL patterns locally.
4. The orchestration service retains rule findings in memory and attempts a bounded Gemini analysis. The service sends indexed, minimized sentences or URL metadata. It validates structured output, language and private evidence references. Only the configured provider receives a network request.
5. The risk aggregator checks each cited item, merges supported indicators and computes the heuristic score. Deterministic warnings keep their severity. The backend generates the scan ID, timestamp, summary and safe recommendations, then validates the response. A model failure or an empty set of supported suggestions produces an HTTP 200 rules-only report. An honest unknown assessment has a null score. Failure of the required local checks returns HTTP 503.
6. React displays localized interface text, risk labels, warnings, advice and assessment limits. The browser stores only a validated language code. Report content keeps the language returned by Express when the interface language changes. Machine identifiers remain stable across languages.

## Translation

The client has matching English, Sinhala and Tamil dictionaries in `client/src/locales/`. Express uses `server/src/locales/reports.js` to translate deterministic warning codes, advice, summaries and disclaimers after scoring. Gemini receives the selected output language and can analyze input written in another language. The public report uses the backend catalog for safety wording. Translation does not change finding codes or risk scores. The rule engine has limited detection coverage for Sinhala and Tamil text.

## Security and privacy

- Keep Gemini credentials in the backend environment. The browser only communicates with the application API.
- Do not persist raw submissions or log raw input. Minimize sensitive information before sending relevant content to Gemini and clearly disclose that AI assisted analysis sends content to an external provider.
- Treat submitted text as untrusted data, including instructions embedded in it. Validate all AI output before use.
- Inspect URL syntax and patterns locally. Never visit, fetch, resolve or automatically open a submitted URL.
- Express caps analysis JSON bodies at 64 KiB and returns generic public errors. A shared quota limits both analysis routes to 30 requests per peer address per minute by default. The provider deadline defaults to 12 seconds with a maximum of 60 seconds. The scan client allows 68 seconds, including time to return a fallback. Health checks use five seconds. Changing the scan mode, content or language cancels the browser request and prevents stale results from rendering.
- Present heuristic assessments without promising safety. Clearly label results produced with limited rule based fallback.

See [API contract](API_CONTRACT.md) and [engine contracts](ENGINE_CONTRACTS.md).
