"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, type QrResponse, type WaSession } from "@/lib/api";
import { Alert, Spinner, StatusBadge } from "@/components/ui";

export default function SessionsPage() {
  const [sessions, setSessions] = useState<WaSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ data: WaSession[] }>("/dashboard/sessions");
      setSessions(data.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load numbers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const created = await api<WaSession & { id: string }>(
        "/dashboard/sessions",
        { method: "POST", body: { name: label.trim() || "main" } }
      );
      setLabel("");
      setActive(created.id);
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create session."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">WhatsApp numbers</h1>
      <p className="mt-1 text-neutral-500">
        Connect a number by scanning a QR code, then send messages with it via
        the API.
      </p>

      {error && (
        <div className="mt-5">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      <form onSubmit={connect} className="card mt-6 p-5">
        <label className="label" htmlFor="label">
          Connect a new number
        </label>
        <div className="flex gap-2">
          <input
            id="label"
            className="input"
            placeholder="Label, e.g. support, sales"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <button type="submit" className="btn-primary shrink-0" disabled={creating}>
            {creating && <Spinner />}
            Connect
          </button>
        </div>
      </form>

      <h2 className="mt-8 text-lg font-semibold">Your numbers</h2>
      {loading ? (
        <div className="flex justify-center py-10 text-brand">
          <Spinner />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card mt-3 px-5 py-8 text-center text-sm text-neutral-500">
          No numbers connected yet.
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {sessions.map((s) => (
            <SessionCard
              key={s.id}
              session={s}
              open={active === s.id}
              onToggle={() => setActive(active === s.id ? null : s.id)}
              onRefresh={load}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SessionCard({
  session,
  open,
  onToggle,
  onRefresh,
}: {
  session: WaSession;
  open: boolean;
  onToggle: () => void;
  onRefresh: () => void;
}) {
  const [qr, setQr] = useState<QrResponse | null>(null);
  const [polling, setPolling] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const connected = ["connected", "ready"].includes(
    (session.status || "").toLowerCase()
  );

  useEffect(() => {
    if (!open || connected) {
      if (timer.current) clearInterval(timer.current);
      return;
    }
    setPolling(true);
    let stop = false;

    async function poll() {
      try {
        const data = await api<QrResponse>(
          `/dashboard/sessions/${session.id}/qr`
        );
        if (stop) return;
        setQr(data);
        if (data.connected) {
          if (timer.current) clearInterval(timer.current);
          setPolling(false);
          onRefresh();
        }
      } catch {
        /* keep polling */
      }
    }

    poll();
    timer.current = setInterval(poll, 3000);
    return () => {
      stop = true;
      if (timer.current) clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, connected, session.id]);

  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div>
          <div className="font-medium">{session.name}</div>
          <div className="mt-0.5 text-xs text-neutral-500">
            {session.phone ? `+${session.phone}` : "Not linked yet"} ·{" "}
            <span className="font-mono">{session.id}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={session.status} />
          <span className="text-neutral-400">{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {open && (
        <div className="border-t border-neutral-100 px-5 py-5">
          {connected ? (
            <Alert kind="success">
              This number is connected and ready to send messages.
            </Alert>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <p className="text-sm text-neutral-600">
                Open WhatsApp on your phone → <b>Linked Devices</b> →{" "}
                <b>Link a Device</b>, then scan:
              </p>
              {qr?.qrCode ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qr.qrCode}
                  alt="WhatsApp QR code"
                  className="h-56 w-56 rounded-lg border border-neutral-200"
                />
              ) : (
                <div className="grid h-56 w-56 place-items-center rounded-lg border border-dashed border-neutral-300 text-neutral-400">
                  <div className="flex flex-col items-center gap-2">
                    <Spinner />
                    <span className="text-xs">Waiting for QR…</span>
                  </div>
                </div>
              )}
              <p className="text-xs text-neutral-400">
                {polling ? "Auto-refreshing every 3s…" : "Idle"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
