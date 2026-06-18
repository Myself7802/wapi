import { appendToCollection, readCollection } from "../lib/store.js";
import { uuid } from "../lib/crypto.js";

const USAGE = "usage";

export function logUsage({ accountId, keyId, endpoint, status, meta }) {
  return appendToCollection(USAGE, {
    id: uuid(),
    accountId,
    keyId,
    endpoint,
    status,
    meta: meta || null,
    at: new Date().toISOString(),
  });
}

export function listUsage(accountId, limit = 100) {
  return readCollection(USAGE)
    .filter((u) => u.accountId === accountId)
    .slice(-limit)
    .reverse();
}

export function usageSummary(accountId) {
  const rows = readCollection(USAGE).filter((u) => u.accountId === accountId);
  const today = new Date().toISOString().slice(0, 10);
  return {
    total: rows.length,
    today: rows.filter((u) => u.at.slice(0, 10) === today).length,
    failed: rows.filter((u) => u.status >= 400).length,
  };
}
