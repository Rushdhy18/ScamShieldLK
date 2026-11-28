# System architecture

ScamShield LK uses two npm workspaces. React renders the interface in `client/`, and Express handles requests in `server/`. The browser uses relative `/api` paths. In development, Vite proxies these requests to Express on port 5000.

The health endpoint and status screen are operational. Phase 02 provides the contracts and validation utilities for the following planned analysis flow.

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

## Planned request lifecycle

1. The browser collects a message or URL and the preferred language, shows loading state, and submits JSON to the corresponding endpoint.
2. Express enforces the body size limit, validates the strict request schema, trims content and defaults the language to English. Invalid requests receive a public error.
3. The rule engine evaluates text or parsed URL patterns locally. The Gemini service may receive the relevant content after sensitive information is minimized and the user is informed about the external provider.
4. The Gemini service validates the structured output. Provider failure, timeout or invalid output leaves usable rule results available.
5. The risk aggregator merges findings by code, preserves serious deterministic indicators, assigns sources and computes the heuristic score. The backend generates the scan ID and timestamp, selects the analysis mode and validates the complete response.
6. React displays the risk, warnings, advice and limits of the assessment. The response language identifies the language actually returned, so React can tell the user about a fallback. Machine identifiers remain stable across languages.

## Security and privacy

- Keep Gemini credentials in the backend environment. The browser only communicates with the application API.
- Do not persist raw submissions or log raw input. Minimize sensitive information before sending relevant content to Gemini and clearly disclose that AI assisted analysis sends content to an external provider.
- Treat submitted text as untrusted data, including instructions embedded in it. Validate all AI output before use.
- Inspect URL syntax and patterns locally. Never visit, fetch, resolve or automatically open a submitted URL.
- Express currently caps JSON bodies at 16 KiB and returns generic public errors. Future analysis routes will add rate limits and provider timeouts.
- Present heuristic assessments without promising safety. Clearly label results produced with limited rule based fallback.

See [API contract](API_CONTRACT.md) and [engine contracts](ENGINE_CONTRACTS.md).
