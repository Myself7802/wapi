import { resolveKey } from "../services/apiKeys.js";
import { getAccountById } from "../services/accounts.js";
import { unauthorized } from "../lib/errors.js";

// Protects the public /v1 API. Accepts either:
//   Authorization: Bearer wapi_xxx
//   x-api-key: wapi_xxx
export function apiKeyAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : null;
  const raw = bearer || req.headers["x-api-key"] || null;

  const key = resolveKey(raw);
  if (!key) return next(unauthorized("Invalid or missing API key.", "invalid_api_key"));

  req.apiKey = key;
  req.account = getAccountById(key.accountId);
  next();
}
