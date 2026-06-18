import {
  listSessions,
  getSession,
  createSession,
  startSession,
  getQrCode,
} from "../openwa/client.js";
import { notFound } from "../lib/errors.js";

// A developer's sessions are namespaced by their account id so accounts
// can't see or use each other's WhatsApp numbers.
export function sessionPrefix(accountId) {
  return `acct_${accountId}__`;
}

export function toPublicSession(s) {
  if (!s) return null;
  return {
    id: s.id,
    name: String(s.name || "").split("__").pop(),
    status: s.status,
    phone: s.phone || null,
    pushName: s.pushName || null,
    connectedAt: s.connectedAt || null,
  };
}

export async function ownedSessions(accountId) {
  const prefix = sessionPrefix(accountId);
  const all = await listSessions();
  return all.filter((s) => String(s.name || "").startsWith(prefix));
}

export async function assertOwned(accountId, sessionId) {
  const owned = await ownedSessions(accountId);
  const found = owned.find((s) => s.id === sessionId);
  if (!found) throw notFound("Session not found.", "session_not_found");
  return found;
}

// Creates and starts a namespaced session, returning the engine session object.
export async function createOwnedSession(accountId, label) {
  const clean = String(label || "").trim() || "default";
  const name = `${sessionPrefix(accountId)}${clean}`;
  const session = await createSession(name);
  const id = session.id || session.data?.id;
  try {
    await startSession(id);
  } catch {
    // session may already be starting
  }
  return { session, id };
}

// Resolves the QR/connection state for an owned session.
export async function qrState(accountId, sessionId) {
  await assertOwned(accountId, sessionId);
  const session = await getSession(sessionId);
  const status = String(session.status || "").toLowerCase();
  if (["ready", "connected"].includes(status)) {
    return { status, connected: true };
  }
  try {
    const qr = await getQrCode(sessionId);
    return {
      status,
      connected: false,
      qrCode: qr.qrCode || qr.qr || qr.data?.qrCode || null,
    };
  } catch {
    return { status, connected: false, qrCode: null };
  }
}

export { getSession };
