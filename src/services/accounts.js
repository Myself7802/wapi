import { readCollection, writeCollection } from "../lib/store.js";
import {
  uuid,
  hashPassword,
  verifyPassword,
  newSessionToken,
} from "../lib/crypto.js";
import { badRequest, unauthorized } from "../lib/errors.js";

const ACCOUNTS = "accounts";
const SESSIONS = "dashboard_sessions";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function publicAccount(a) {
  if (!a) return null;
  return { id: a.id, email: a.email, name: a.name, createdAt: a.createdAt };
}

export function createAccount({ email, password, name }) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw badRequest("Enter a valid email address.");
  }
  if (String(password || "").length < 8) {
    throw badRequest("Password must be at least 8 characters.");
  }

  const accounts = readCollection(ACCOUNTS);
  if (accounts.some((a) => a.email === normalized)) {
    throw badRequest("An account with this email already exists.", "email_taken");
  }

  const account = {
    id: uuid(),
    email: normalized,
    name: String(name || "").trim() || normalized.split("@")[0],
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  accounts.push(account);
  writeCollection(ACCOUNTS, accounts);
  return publicAccount(account);
}

export function authenticate({ email, password }) {
  const normalized = String(email || "").trim().toLowerCase();
  const account = readCollection(ACCOUNTS).find((a) => a.email === normalized);
  if (!account || !verifyPassword(password, account.passwordHash)) {
    throw unauthorized("Invalid email or password.");
  }
  return publicAccount(account);
}

export function getAccountById(id) {
  return publicAccount(readCollection(ACCOUNTS).find((a) => a.id === id));
}

// ----- Dashboard sessions -----

export function issueSession(accountId) {
  const sessions = readCollection(SESSIONS);
  const token = newSessionToken();
  sessions.push({ token, accountId, createdAt: Date.now() });
  writeCollection(SESSIONS, sessions);
  return token;
}

export function revokeSession(token) {
  const sessions = readCollection(SESSIONS).filter((s) => s.token !== token);
  writeCollection(SESSIONS, sessions);
}

export function accountFromSession(token) {
  if (!token) return null;
  const sessions = readCollection(SESSIONS);
  const entry = sessions.find((s) => s.token === token);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > SESSION_TTL_MS) {
    revokeSession(token);
    return null;
  }
  return getAccountById(entry.accountId);
}
