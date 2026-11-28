# ScamShield LK frontend

The single page includes responsive navigation, two scanner modes, a result panel and practical safety tips. The footer checks the Express health endpoint. The scanner uses the shared API client and shows the service unavailable state while the analysis routes are pending.

The interface uses English labels from the localization foundation and sends the selected `en`, `si` or `ta` code with each request. Results identify the actual explanation language and announce a fallback when it differs. Full interface translation and live multilingual analysis are pending.

## Local verification

1. Run `npm run dev` from the repository root and open http://localhost:5173.
2. Check the navigation and language selector at mobile and desktop widths. Verify the footer shows **Backend connected**.
3. Switch between message and URL modes. Try a fictional example, clear the input, and confirm that empty input and malformed URLs disable submission. Submit a valid example to see the unavailable state and retry action.
4. Open **Development preview · Simulated results** below the scanner. Select high, caution, low, unknown and rules only examples. Select a different analysis language in the header to inspect the fallback notice.
5. Run `npm run build` to produce the frontend bundle. Preview fixtures are excluded from the production JavaScript.

Preview results are isolated from requests and labelled as simulated. The scanner never substitutes a preview for a failed request. The result view expects the documented API response once the backend implements analysis routes.
