import { config } from "../config.js";
import { ApiError } from "../lib/errors.js";

function headers() {
  return {
    "X-API-Key": config.openwaApiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function request(method, urlPath, body) {
  let res;
  try {
    res = await fetch(`${config.openwaBaseUrl}${urlPath}`, {
      method,
      headers: headers(),
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new ApiError(502, "WhatsApp engine is unreachable.", "engine_unreachable");
  }

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = typeof data === "string" ? data : data?.message || "Engine error";
    throw new ApiError(res.status >= 500 ? 502 : res.status, String(msg).slice(0, 300), "engine_error");
  }
  return data;
}

export async function engineHealthy() {
  try {
    const res = await fetch(`${config.openwaBaseUrl}/health`, {
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function phoneToChatId(phone) {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) throw new ApiError(400, `Invalid phone number: ${phone}`, "invalid_phone");
  return `${digits}@c.us`;
}

// ----- Sessions -----
export const listSessions = async () => {
  const data = await request("GET", "/sessions");
  return Array.isArray(data) ? data : data?.data || [];
};
export const getSession = (id) => request("GET", `/sessions/${id}`);
export const createSession = (name) => request("POST", "/sessions", { name });
export const startSession = (id) => request("POST", `/sessions/${id}/start`);
export const getQrCode = (id) => request("GET", `/sessions/${id}/qr`);

// ----- Messages -----
export const sendText = (sessionId, phone, text) =>
  request("POST", `/sessions/${sessionId}/messages/send-text`, {
    chatId: phoneToChatId(phone),
    text,
  });

export const sendImage = (sessionId, phone, url, caption) =>
  request("POST", `/sessions/${sessionId}/messages/send-image`, {
    chatId: phoneToChatId(phone),
    url,
    caption,
  });
