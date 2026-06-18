// Typed error so routes can throw and a single handler maps it to JSON.
export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code || "error";
  }
}

export const badRequest = (msg, code) => new ApiError(400, msg, code || "bad_request");
export const unauthorized = (msg, code) => new ApiError(401, msg, code || "unauthorized");
export const forbidden = (msg, code) => new ApiError(403, msg, code || "forbidden");
export const notFound = (msg, code) => new ApiError(404, msg, code || "not_found");
export const tooManyRequests = (msg, code) =>
  new ApiError(429, msg, code || "rate_limited");

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) console.error("[wapi]", err);
  res.status(status).json({
    error: {
      code: err.code || "internal_error",
      message: status >= 500 ? "Internal server error" : err.message,
    },
  });
}

// Wraps async route handlers so thrown errors reach the error handler.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
