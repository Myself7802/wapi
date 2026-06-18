"use client";

import { useState } from "react";
import { api, ApiError, type WaSession } from "@/lib/api";
import { Alert, Spinner } from "@/components/ui";

const API_KEY_STORE = "wapi_playground_key";

export default function PlaygroundPage() {
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(API_KEY_STORE) || "";
  });
  const [sessions, setSessions] = useState<WaSession[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState<"text" | "image">("text");
  const [text, setText] = useState("Hello from WAPI Cloud!");
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function saveKey(value: string) {
    setApiKey(value);
    if (typeof window !== "undefined") {
      if (value) window.localStorage.setItem(API_KEY_STORE, value);
      else window.localStorage.removeItem(API_KEY_STORE);
    }
  }

  async function loadSessions() {
    setError(null);
    if (!apiKey.trim()) {
      setError("Paste an API key first.");
      return;
    }
    setLoadingSessions(true);
    try {
      const data = await api<{ data: WaSession[] }>("/v1/sessions", {
        apiKey: apiKey.trim(),
      });
      setSessions(data.data);
      const ready = data.data.find((s) =>
        ["connected", "ready"].includes((s.status || "").toLowerCase())
      );
      if (ready) setSessionId(ready.id);
      else if (data.data[0]) setSessionId(data.data[0].id);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load sessions."
      );
    } finally {
      setLoadingSessions(false);
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!apiKey.trim()) return setError("Paste an API key first.");
    if (!sessionId) return setError("Select a connected number.");
    setSending(true);
    try {
      const body =
        type === "text"
          ? { sessionId, to, type, text }
          : { sessionId, to, type, url, caption };
      const res = await api("/v1/messages", {
        method: "POST",
        apiKey: apiKey.trim(),
        body,
      });
      setResult(JSON.stringify(res, null, 2));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to send.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Playground</h1>
      <p className="mt-1 text-neutral-500">
        Send a test message exactly like your app would — using an API key
        against <code className="font-mono text-sm">/v1/messages</code>.
      </p>

      <div className="card mt-6 p-5">
        <label className="label" htmlFor="apiKey">
          API key
        </label>
        <div className="flex gap-2">
          <input
            id="apiKey"
            className="input font-mono"
            placeholder="wapi_…"
            value={apiKey}
            onChange={(e) => saveKey(e.target.value)}
          />
          <button
            type="button"
            className="btn-ghost shrink-0"
            onClick={loadSessions}
            disabled={loadingSessions}
          >
            {loadingSessions && <Spinner />}
            Load numbers
          </button>
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          Create a key on the API keys page. It&apos;s stored only in this
          browser for convenience.
        </p>
      </div>

      <form onSubmit={send} className="card mt-6 space-y-4 p-5">
        <div>
          <label className="label" htmlFor="session">
            From number
          </label>
          <select
            id="session"
            className="input"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          >
            <option value="">— Load numbers, then select —</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.status}) {s.phone ? `+${s.phone}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="to">
            Recipient
          </label>
          <input
            id="to"
            className="input"
            placeholder="+919999999999"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        <div>
          <label className="label">Type</label>
          <div className="flex gap-2">
            {(["text", "image"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`btn px-4 ${
                  type === t
                    ? "bg-brand text-white"
                    : "bg-white text-neutral-700 ring-1 ring-neutral-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {type === "text" ? (
          <div>
            <label className="label" htmlFor="text">
              Message
            </label>
            <textarea
              id="text"
              className="input min-h-24"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        ) : (
          <>
            <div>
              <label className="label" htmlFor="url">
                Image URL
              </label>
              <input
                id="url"
                className="input"
                placeholder="https://example.com/pic.jpg"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="caption">
                Caption (optional)
              </label>
              <input
                id="caption"
                className="input"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          </>
        )}

        {error && <Alert kind="error">{error}</Alert>}
        {result && (
          <div>
            <Alert kind="success">Message sent!</Alert>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-neutral-900 p-4 text-xs text-green-300">
              {result}
            </pre>
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={sending}>
          {sending && <Spinner />}
          Send message
        </button>
      </form>
    </div>
  );
}
