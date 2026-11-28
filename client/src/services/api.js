import { SCAN_REQUEST_TIMEOUT_MS } from "../../../shared/analysis-timeouts.js";

export class ApiError extends Error {
  constructor(message, code, status = null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

async function request(path, { body, signal } = {}) {
  const timeout = AbortSignal.timeout(body === undefined ? 5000 : SCAN_REQUEST_TIMEOUT_MS);
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;

  function throwIfAborted() {
    if (signal?.aborted) throw new ApiError("Request canceled.", "REQUEST_ABORTED");
    if (timeout.aborted) throw new ApiError("The request timed out.", "REQUEST_TIMEOUT");
  }

  let response;
  try {
    response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: requestSignal,
      cache: "no-store",
      credentials: "same-origin",
    });
  } catch {
    throwIfAborted();
    throw new ApiError("Could not connect to ScamShield LK.", "NETWORK_ERROR");
  }

  let payload;
  const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType === "application/json") {
    try {
      payload = await response.json();
    } catch {
      throwIfAborted();
    }
  }

  if (!response.ok) {
    const code = payload?.success === false ? payload.error?.code : null;
    const errorCode = typeof code === "string" && /^[A-Z_]{1,64}$/.test(code) ? code : "HTTP_ERROR";
    throw new ApiError(`Request failed (HTTP ${response.status}).`, errorCode, response.status);
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ApiError("The service returned an invalid response.", "INVALID_RESPONSE", response.status);
  }
  return payload;
}

export function getHealth({ signal } = {}) {
  return request("/api/health", { signal });
}

export function analyzeMessage(message, language, { signal } = {}) {
  return request("/api/analyze/message", { body: { message, language }, signal });
}

export function analyzeUrl(url, language, { signal } = {}) {
  return request("/api/analyze/url", { body: { url, language }, signal });
}

export function analyzeScreenshot(image, language, { signal } = {}) {
  return request("/api/analyze/screenshot", { body: { ...image, language }, signal });
}

export function getCurrentUser({ signal } = {}) { return request("/api/auth/me", { signal }); }
export function registerAccount(name, email, password) { return request("/api/auth/register", { body: { name, email, password } }); }
export function loginAccount(email, password) { return request("/api/auth/login", { body: { email, password } }); }
export function logoutAccount() { return request("/api/auth/logout", { body: {} }); }
