import { readCollection, writeCollection } from "../lib/store.js";
import { uuid, newApiKey, hashApiKey } from "../lib/crypto.js";
import { notFound } from "../lib/errors.js";

const KEYS = "api_keys";

function publicKey(k) {
  if (!k) return null;
  return {
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    accountId: k.accountId,
    revoked: k.revoked,
    createdAt: k.createdAt,
    lastUsedAt: k.lastUsedAt || null,
  };
}

// Creates a key and returns the RAW key once. It is never retrievable again.
export function createKey(accountId, name) {
  const { raw, hash, prefix } = newApiKey();
  const keys = readCollection(KEYS);
  const record = {
    id: uuid(),
    accountId,
    name: String(name || "").trim() || "Default key",
    hash,
    prefix,
    revoked: false,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  };
  keys.push(record);
  writeCollection(KEYS, keys);
  return { key: raw, ...publicKey(record) };
}

export function listKeys(accountId) {
  return readCollection(KEYS)
    .filter((k) => k.accountId === accountId)
    .map(publicKey);
}

export function revokeKey(accountId, keyId) {
  const keys = readCollection(KEYS);
  const key = keys.find((k) => k.id === keyId && k.accountId === accountId);
  if (!key) throw notFound("API key not found.");
  key.revoked = true;
  writeCollection(KEYS, keys);
  return publicKey(key);
}

// Resolves a raw API key to its (active) record, updating lastUsedAt.
export function resolveKey(rawKey) {
  if (!rawKey) return null;
  const hash = hashApiKey(rawKey);
  const keys = readCollection(KEYS);
  const key = keys.find((k) => k.hash === hash);
  if (!key || key.revoked) return null;
  key.lastUsedAt = new Date().toISOString();
  writeCollection(KEYS, keys);
  return key;
}
