import { accountFromSession } from "../services/accounts.js";
import { unauthorized } from "../lib/errors.js";

// Protects dashboard routes using the Bearer session token from login.
export function dashboardAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  const account = accountFromSession(token);
  if (!account) return next(unauthorized("Please log in."));
  req.account = account;
  req.sessionToken = token;
  next();
}
