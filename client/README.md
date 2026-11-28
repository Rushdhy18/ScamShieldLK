# ScamShield LK frontend

The single page includes responsive navigation, two scanner modes, a result panel and practical safety tips. The footer checks the Express health endpoint. The scanner posts the selected language and content to relative Express endpoints and displays the returned hybrid or rules-only assessment.

The interface has English, Sinhala and Tamil dictionaries and sends the selected `en`, `si` or `ta` code with each request. It saves only the language preference. Changing languages keeps the input and current report. Explicitly scan again to request a report in the new language. Results identify the actual report language. Native-language review and live multilingual Gemini verification remain pending.

## Local verification

1. Run `npm run dev` from the repository root and open http://localhost:5173.
2. Check the navigation and language selector at mobile and desktop widths. Verify the footer shows **Backend connected**.
3. Switch between message and URL modes. Try a fictional example, clear the input, and confirm that empty input and malformed URLs disable submission. With the backend running, inspect the mode and warning sources in the result. With the backend stopped, verify the error and retry action.
4. Open **Development preview · Simulated results** below the scanner. Select high, caution, low, unknown and rules only examples. Select a different analysis language in the header to inspect the fallback notice.
5. Run `npm run build` to produce the frontend bundle. Preview fixtures are excluded from the production JavaScript.

Preview results are isolated from requests and labelled as simulated. The scanner never substitutes a preview for a failed request. Public reports use the English safety catalog and disclose any language fallback.
