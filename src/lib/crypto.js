import crypto from "crypto";

export function uuid() {
  return crypto.randomUUID();
}

// ----- Password hashing (scrypt) -----

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  try {
    const [salt, hash] = String(stored).split(":");
    const test = crypto.scryptSync(password, salt, 64).toString("hex");
    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(test, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

// ----- Dashboard session tokens (opaque) -----

export function newSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

// ----- Developer API keys -----
// Format: wapi_<random>. We store only a SHA-256 hash, never the raw key.

export function newApiKey() {
  const raw = `wapi_${crypto.randomBytes(24).toString("hex")}`;
  return { raw, hash: hashApiKey(raw), prefix: raw.slice(0, 12) };
}

export function hashApiKey(raw) {
  return crypto.createHash("sha256").update(String(raw)).digest("hex");
}
