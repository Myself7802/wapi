"use client";

import { useEffect, useState } from "react";
import {
  api,
  ApiError,
  type ApiKey,
  type CreatedApiKey,
} from "@/lib/api";
import { Alert, CopyButton, Spinner } from "@/components/ui";

export default function KeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [justCreated, setJustCreated] = useState<CreatedApiKey | null>(null);

  async function load() {
    try {
      const data = await api<{ keys: ApiKey[] }>("/dashboard/keys");
      setKeys(data.keys);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load keys.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const created = await api<CreatedApiKey>("/dashboard/keys", {
        method: "POST",
        body: { name: name.trim() || "Default key" },
      });
      setJustCreated(created);
      setName("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create key.");
    } finally {
      setCreating(false);
    }
  }

  async function revoke(id: string) {
    if (!confirm("Revoke this key? Apps using it will stop working immediately."))
      return;
    try {
      await api(`/dashboard/keys/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to revoke key.");
    }
  }

  const activeKeys = keys.filter((k) => !k.revoked);

  return (
    <div>
      <h1 className="text-2xl font-bold">API keys</h1>
      <p className="mt-1 text-neutral-500">
        Use these secret keys to authenticate your requests to{" "}
        <code className="font-mono text-sm">/v1</code>.
      </p>

      {error && (
        <div className="mt-5">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      {justCreated && (
        <div className="card mt-6 border-brand/30 bg-brand/5 p-5">
          <h2 className="font-semibold text-brand-dark">
            Your new API key — copy it now
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            This is the only time the full key is shown. Store it somewhere safe.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-neutral-900 px-3 py-2.5">
            <code className="flex-1 overflow-x-auto font-mono text-sm text-green-300">
              {justCreated.key}
            </code>
            <CopyButton value={justCreated.key} />
          </div>
          <button
            className="btn-ghost mt-3"
            onClick={() => setJustCreated(null)}
          >
            I&apos;ve saved it
          </button>
        </div>
      )}

      <form onSubmit={createKey} className="card mt-6 p-5">
        <label className="label" htmlFor="keyName">
          Create a new key
        </label>
        <div className="flex gap-2">
          <input
            id="keyName"
            className="input"
            placeholder="e.g. Production app"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn-primary shrink-0" disabled={creating}>
            {creating && <Spinner />}
            Create key
          </button>
        </div>
      </form>

      <h2 className="mt-8 text-lg font-semibold">Your keys</h2>
      <div className="card mt-3 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-10 text-brand">
            <Spinner />
          </div>
        ) : activeKeys.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-neutral-500">
            No active keys yet. Create one above.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Key prefix</th>
                <th className="px-5 py-3 font-medium">Last used</th>
                <th className="px-5 py-3 font-medium">Created</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {activeKeys.map((k) => (
                <tr key={k.id}>
                  <td className="px-5 py-3 font-medium">{k.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-neutral-600">
                    {k.prefix}…
                  </td>
                  <td className="px-5 py-3 text-neutral-500">
                    {k.lastUsedAt
                      ? new Date(k.lastUsedAt).toLocaleDateString()
                      : "Never"}
                  </td>
                  <td className="px-5 py-3 text-neutral-500">
                    {new Date(k.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      className="btn-danger px-3 py-1 text-xs"
                      onClick={() => revoke(k.id)}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
