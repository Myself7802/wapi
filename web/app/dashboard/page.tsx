"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  api,
  ApiError,
  type UsageRow,
  type UsageSummary,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Alert, Spinner } from "@/components/ui";

export default function OverviewPage() {
  const { account } = useAuth();
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [recent, setRecent] = useState<UsageRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api<{ summary: UsageSummary; recent: UsageRow[] }>(
          "/dashboard/usage"
        );
        setSummary(data.summary);
        setRecent(data.recent);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to load usage.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">
        Welcome, {account?.name?.split(" ")[0] || "developer"} 👋
      </h1>
      <p className="mt-1 text-neutral-500">
        Here&apos;s a snapshot of your account activity.
      </p>

      {error && (
        <div className="mt-6">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div className="mt-10 flex justify-center text-brand">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Stat label="Total API calls" value={summary?.total ?? 0} />
            <Stat label="Calls today" value={summary?.today ?? 0} />
            <Stat
              label="Failed calls"
              value={summary?.failed ?? 0}
              tone={summary?.failed ? "warn" : "ok"}
            />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard/keys" className="btn-primary">
              Create an API key
            </Link>
            <Link href="/dashboard/sessions" className="btn-ghost">
              Connect a WhatsApp number
            </Link>
          </div>

          <h2 className="mt-10 text-lg font-semibold">Recent activity</h2>
          <div className="card mt-3 overflow-hidden">
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-neutral-500">
                No API calls yet. Create a key and send your first message.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Endpoint</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recent.slice(0, 25).map((row) => (
                    <tr key={row.id}>
                      <td className="px-5 py-2.5 font-mono text-xs">
                        {row.endpoint}
                      </td>
                      <td className="px-5 py-2.5">
                        <span
                          className={`badge ${
                            row.status >= 400
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-neutral-500">
                        {new Date(row.at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "ok",
}: {
  label: string;
  value: number;
  tone?: "ok" | "warn";
}) {
  return (
    <div className="card p-5">
      <div className="text-sm text-neutral-500">{label}</div>
      <div
        className={`mt-1 text-3xl font-bold ${
          tone === "warn" && value > 0 ? "text-red-600" : "text-neutral-900"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
