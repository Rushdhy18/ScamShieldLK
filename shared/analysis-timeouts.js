// The browser must outlast even the longest supported runtime provider deadline.
export const MAX_GEMINI_TIMEOUT_MS = 60_000;
export const SCAN_REQUEST_TIMEOUT_MS = MAX_GEMINI_TIMEOUT_MS + 8_000;
