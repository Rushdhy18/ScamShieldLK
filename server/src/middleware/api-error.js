import { API_ERROR_CODES } from "../constants/analysis.constants.js";

const { INTERNAL_ERROR, NOT_FOUND, PAYLOAD_TOO_LARGE, VALIDATION_ERROR } = API_ERROR_CODES;

export function sendError(res, status, code, message) {
  return res.status(status).json({ success: false, error: { code, message } });
}

export function notFound(_req, res) {
  return sendError(res, 404, NOT_FOUND, "Route not found.");
}

export function handleApiError(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (err.status === 413) return sendError(res, 413, PAYLOAD_TOO_LARGE, "Request body is too large.");
  if (err.status >= 400 && err.status < 500) {
    return sendError(res, 400, VALIDATION_ERROR, "Please provide a valid request.");
  }
  return sendError(res, 500, INTERNAL_ERROR, "An unexpected error occurred.");
}
