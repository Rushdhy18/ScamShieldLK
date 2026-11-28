# ScamShield LK

**Think Before You Click.**

People in Sri Lanka encounter suspicious messages, phishing links and fraudulent ads in multiple languages. ScamShield LK aims to help everyday internet users recognize warning signs and choose a practical next step.

## Current status

Phase 01 provides the npm workspace, a responsive initialization screen and an Express health endpoint. The screen checks the API when opened, reports connection failures and offers a retry.

Phase 02 adds strict request and response schemas, risk thresholds, consistent API errors and a shared browser API client.

Phase 03 adds the message and URL scanner interface, validation, risk assessment components, language selection and safety tips. See the [frontend guide](client/README.md) for local verification and development previews.

Phase 04 enables local rule analysis at `POST /api/analyze/message` and `POST /api/analyze/url`. The Express API returns heuristic assessments and practical recommendations using the existing response contract.

- [System architecture](docs/ARCHITECTURE.md)
- [Public API contract](docs/API_CONTRACT.md)
- [Internal engine contracts](docs/ENGINE_CONTRACTS.md)

## Planned MVP

Future phases will analyze messages, URLs and advertisements using deterministic rules and optional Gemini contextual analysis. The goal is to explain heuristic risk indicators and practical precautions in English, Sinhala and Tamil. Rule-based analysis will remain available during AI service outages.

## Local setup

Use Node.js 22.12 or newer and npm. From the repository root, run:

```sh
npm install
npm run dev
```

Open http://localhost:5173. The Vite development server proxies relative `/api` requests to http://localhost:5000. Both ports must be available.

The server runs with defaults. To customize local settings, copy `server/.env.example` to `server/.env`. On PowerShell use `Copy-Item server/.env.example server/.env`.

| Variable | Purpose |
| --- | --- |
| PORT | Backend port, default 5000. Adjust the Vite proxy if changing this. |
| ANALYSIS_RATE_LIMIT | Analysis requests per peer address per minute, default 30 across both endpoints. |
| NODE_ENV | Runtime environment, normally development locally. |
| GEMINI_API_KEY | Reserved for a future server integration. Leave empty. |
| GEMINI_MODEL | Reserved for future model selection. Leave empty. |

## Commands

| Command | Result |
| --- | --- |
| `npm run dev` | Start both development processes with labeled output. |
| `npm run dev:client` | Start Vite on port 5173. |
| `npm run dev:server` | Start Express with Node watch mode. |
| `npm run build` | Compile the client to `client/dist/`. |
| `npm run test` | Run the schema, risk and Express API tests once. |
| `npm run start` | Start the backend without watch mode. |

## Health API

`GET /api/health` returns HTTP 200 and JSON:

```json
{"status":"ok","service":"ScamShield LK","version":"0.1.0"}
```

Unknown API routes return HTTP 404 with `{"success":false,"error":{"code":"NOT_FOUND","message":"Route not found."}}`. Tests run locally without an API key or a separately running server.

## Stack and team

The JavaScript workspaces use React, Vite, Tailwind CSS and Lucide React for the client. The server uses Node.js, Express, dotenv, Helmet, Zod and Express Rate Limit. Concurrently runs local development. The Google Gen AI SDK is reserved for a later phase.

| Role | Responsibility |
| --- | --- |
| Member 01 | Frontend and team coordination |
| Member 02 | Backend and API integration |
| Member 03 | Gemini integration |
| Member 04 | Detection rules and testing |

Codex assisted with Phase 01 implementation and verification. See [AGENTS.md](AGENTS.md) for team ownership and development rules.

## Current limitations

The rules and explanations currently cover English. The API accepts Sinhala and Tamil inputs and reports English as the actual explanation language. Local rules can miss scams or flag legitimate content. URL scans inspect address syntax without checking page contents or reputation. Gemini calls, translated explanations and production frontend hosting are pending.
