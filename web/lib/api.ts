export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000";

const TOKEN_KEY = "wapi_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  /** Use the API key instead of the dashboard session token. */
  apiKey?: string;
  /** Skip attaching the dashboard session token. */
  noAuth?: boolean;
};

export async function api<T = any>(
  path: string,
  opts: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (opts.apiKey) {
    headers["Authorization"] = `Bearer ${opts.apiKey}`;
  } else if (!opts.noAuth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: opts.method || "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(
      `Cannot reach the API at ${API_BASE_URL}. Is the backend running and reachable?`,
      "network_error",
      0
    );
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;

  if (!res.ok) {
    const err = data?.error;
    throw new ApiError(
      err?.message || res.statusText || "Request failed",
      err?.code || "request_failed",
      res.status
    );
  }

  return data as T;
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

// ---------- Typed shapes (match the backend) ----------

export type Account = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

export type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  accountId: string;
  revoked: boolean;
  createdAt: string;
  lastUsedAt: string | null;
};

export type CreatedApiKey = ApiKey & { key: string };

export type WaSession = {
  id: string;
  name: string;
  status: string;
  phone: string | null;
  pushName: string | null;
  connectedAt: string | null;
};

export type QrResponse = {
  status: string;
  connected: boolean;
  qrCode?: string | null;
};

export type UsageSummary = { total: number; today: number; failed: number };

export type UsageRow = {
  id: string;
  accountId: string;
  keyId: string;
  endpoint: string;
  status: number;
  meta: Record<string, unknown> | null;
  at: string;
};
