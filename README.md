# ScamShield LK

**Think Before You Click.**

People in Sri Lanka encounter suspicious messages, phishing links and fraudulent ads in multiple languages. ScamShield LK aims to help everyday internet users recognize warning signs and choose a practical next step.

## Current status

Phase 01 provides the npm workspace, a responsive initialization screen and an Express health endpoint. The screen checks the API when opened, reports connection failures and offers a retry.

Phase 02 adds strict request and response schemas, risk thresholds, consistent API errors and a shared browser API client.

Phase 03 adds the message and URL scanner interface, validation, risk assessment components, language selection and safety tips. See the [frontend guide](client/README.md) for local verification and development previews.

Phase 04 enables local rule analysis at `POST /api/analyze/message` and `POST /api/analyze/url`. The Express API returns heuristic assessments and practical recommendations using the existing response contract.

Phase 05 adds a server-side Gemini analysis service and an opt-in smoke command. Phase 06 connects the real message and URL scanners to Express, local detection and optional Gemini analysis. The dashboard shows the heuristic score, warning sources, practical actions and actual report language. Missing credentials, outages and unusable suggestions leave local scanning available. See the [AI integration guide](docs/AI_INTEGRATION.md).

Phase 09 polishes the multilingual interface and adds a single-server production build. In production, Express serves the compiled React application and the existing `/api` routes from one origin while retaining Helmet, request validation, rate limiting and rules-only fallback.

The final hackathon build adds three guest-safe capabilities: Gemini screenshot analysis for explicitly approved PNG, JPEG and WebP uploads, temporary in-memory account registration and sessions, and a deterministic Scam Recovery Assistant. Existing message and URL scanning remains available without signing in.

- [System architecture](docs/ARCHITECTURE.md)
- [Public API contract](docs/API_CONTRACT.md)
- [Internal engine contracts](docs/ENGINE_CONTRACTS.md)

## Try a scan

Select a language and submit the fictional message `Send your OTP.` in Message mode. With Gemini disabled, the result shows high heuristic risk (75/100), a rules warning and advice to keep the code private. Equivalent Sinhala and Tamil credential requests are also handled by local rules. In URL mode, an HTTP address such as `http://192.0.2.44/verify` shows high heuristic risk (75/100); that example also reports its IP-address warning. A valid ordinary HTTPS address returns a low observed syntax risk (0/100). The app never visits or verifies the submitted address.

Screenshot mode accepts one PNG, JPEG or WebP image up to 3 MB. Crop or redact passwords, OTP values, account numbers, personal conversations and other sensitive material before selecting the confirmation box. The screenshot is held in memory and sent inline to the configured Gemini model; it is not saved by ScamShield LK. Screenshot analysis has no local OCR fallback, so it reports unavailable when Gemini cannot run and directs the user to paste visible text into Message mode.

The Recovery Assistant works without Gemini or an account. Select what happened to generate a prioritized checklist and mark actions complete. Never enter actual credentials or transaction details into the assistant.

## Development

Use Node.js 22.12 or newer and npm. From the repository root, run:

```sh
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies relative `/api` requests to Express on port 5000. For a second local instance, set `DEV_CLIENT_PORT` and `PORT` in the shell running `npm run dev`. The browser and proxy read no Gemini credentials.

Registration and login are optional. Demonstration users, password hashes and sessions exist only in bounded process memory and reset whenever Express restarts. This temporary authentication is suitable for the local hackathon demonstration, not a public production deployment.

Local scanning works with defaults. To enable Gemini, create the ignored `server/.env` from the example, set the private key, an available model and `GEMINI_ENABLED=true`, then restart Express. To verify fallback, start the app with a process-level `GEMINI_ENABLED=false` override.

## Production

Install the locked dependencies, compile the frontend and start the single production server:

```sh
npm ci
npm run build
npm run start
```

Open http://localhost:5000. Express serves `client/dist/`, keeps `/api` routes ahead of the browser-navigation fallback and fails at startup with a clear message if the frontend has not been built. Set `PORT` to change the port and `HOST` when a deployment environment requires a different bind address; the safe default host is `127.0.0.1`. Gemini remains optional and all credentials stay in the server environment.

### Vercel

Set the Vercel project's Root Directory to the repository root (`.`), so Vercel reads the root `package.json` and `vercel.json`. The tracked configuration installs the npm workspaces, builds the Vite client into `client/dist`, and routes `/api/*` to a Node function exporting the existing Express app. Static assets and browser routes are served by Vercel. Remove any project-level Install Command override such as `npm install --prefix=..` if it takes precedence over the tracked configuration.

Message and URL scans work without Gemini. To enable Gemini on Vercel, set `GEMINI_ENABLED=true`, `GEMINI_API_KEY`, and `GEMINI_MODEL` as server-side project environment variables; never use a `VITE_` prefix for the key. The demo account system stores users and sessions only in function memory, so registration and login are not reliable across function instances or restarts and should be replaced before public use.

| Variable | Purpose |
| --- | --- |
| PORT | Backend port, default 5000. Set it in the launching shell to configure both Express and the Vite proxy. |
| HOST | Production bind address, default `127.0.0.1`. Set it explicitly when a future hosting environment requires an external interface. |
| DEV_CLIENT_PORT | Optional Vite development port, default 5173. |
| ANALYSIS_RATE_LIMIT | Analysis requests per peer address per minute, default 30 across both endpoints. |
| NODE_ENV | Runtime environment, normally development locally. |
| GEMINI_API_KEY | Server credential for opt-in Gemini requests. |
| GEMINI_MODEL | Gemini model identifier. Screenshot analysis requires a model available to the key that supports inline image input and structured output. |
| GEMINI_ENABLED | Set to `true` to allow Gemini requests. Defaults to disabled. |
| GEMINI_TIMEOUT_MS | Gemini request deadline, default 12000 ms. |

## Commands

| Command | Result |
| --- | --- |
| `npm run dev` | Start both development processes with labeled output. |
| `npm run dev:client` | Start Vite on port 5173. |
| `npm run dev:server` | Start Express with Node watch mode. |
| `npm run build` | Compile the client to `client/dist/`. |
| `npm run test` | Run the rule, contract, privacy, SDK and HTTP integration tests with fictional inputs and provider mocks. |
| `npm run start` | Start the production server for the compiled frontend and APIs. Run `npm run build` first. |

## Health API

`GET /api/health` returns HTTP 200 and JSON:

```json
{"status":"ok","service":"ScamShield LK","version":"0.1.0"}
```

Unknown API routes return HTTP 404 with `{"success":false,"error":{"code":"NOT_FOUND","message":"Route not found."}}`. Tests run locally without an API key or a separately running server.

## Stack and team

The JavaScript workspaces use React, Vite, Tailwind CSS and Lucide React for the client. The server uses Node.js, Express, dotenv, Helmet, Zod and Express Rate Limit. Concurrently runs local development. The Gemini service uses the Google Gen AI SDK.

Gemini is used for optional contextual message/URL analysis and multimodal screenshot reading. Deterministic JavaScript rules perform scoring and recovery-plan generation. External implementation references include Google's official image-understanding and structured-output documentation; no image upload, authentication or database dependency was added.

| Role | Responsibility |
| --- | --- |
| Member 01 | Frontend and team coordination |
| Member 02 | Backend and API integration |
| Member 03 | Gemini integration |
| Member 04 | Detection rules and testing |

Codex assisted with Phase 01 implementation and verification. See [AGENTS.md](AGENTS.md) for team ownership and development rules.

## Languages and accessibility

The core interface and deterministic safety reports support English, Sinhala and Tamil. The selected language is stored as a language code in browser storage. Messages and reports stay in memory. Changing the interface language preserves entered content and existing results, and does not trigger another Gemini request. A report retains its original language until the user explicitly scans again. The page language, labels, live status text, keyboard focus and reduced-motion handling support the core workflow.

Gemini receives the selected output language independently of the input text. Its output is validated, and local safety wording is used for accepted findings. Static translations require no provider request. The rules and evidence checks have limited Sinhala and Tamil detection coverage. Native-language review of translated wording and live Gemini verification remain pending. Both engines can miss scams or flag legitimate content. The score has no calibrated probability interpretation.

Authentication limitations: accounts are not durable, there is no password reset or email verification, and sessions are valid only in the current server process. Review proxy-aware HTTPS cookie configuration and replace the in-memory stores with an appropriate persistent identity system before public deployment.

Phase 09 verification on 28 November 2026 passed 241 automated tests and a Vite production build. The resulting application was started without Vite and verified through one Express origin: entry page, favicon, browser fallback, health API, message scanner, URL scanner, JSON API 404s, missing assets, environment-file probes and security headers all behaved as intended. Edge checks covered 375, 768, 1024 and 1440 pixel widths in English, Sinhala and Tamil without horizontal overflow. Live Google verification is pending because valid Gemini credentials were not configured in the verification environment. The application has not been publicly deployed; deployment belongs to a later phase.

Final hackathon verification on 28 November 2026 passed 261 automated tests across 13 files and rebuilt the Vite client successfully. A disabled-Gemini production run verified guest message and URL scans, account registration/session/logout, honest screenshot-unavailable fallback, CSP and the single-server entry page. Headless Edge verified the three languages at 375, 768 and 1440 pixels, the authentication forms and a generated recovery checklist. Live multimodal Gemini verification remains pending.
