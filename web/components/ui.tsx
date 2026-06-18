"use client";

import { useState } from "react";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      width="18"
      height="18"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

export function Alert({
  kind = "error",
  children,
}: {
  kind?: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    error: "bg-red-50 text-red-700 ring-red-200",
    success: "bg-green-50 text-green-700 ring-green-200",
    info: "bg-blue-50 text-blue-700 ring-blue-200",
  }[kind];
  return (
    <div className={`rounded-lg px-3 py-2 text-sm ring-1 ${styles}`}>
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  const connected = ["connected", "ready"].includes(s);
  const pending = ["qr_ready", "starting", "qr", "loading"].includes(s);
  const cls = connected
    ? "bg-green-100 text-green-700"
    : pending
      ? "bg-amber-100 text-amber-700"
      : "bg-neutral-100 text-neutral-600";
  return (
    <span className={`badge ${cls}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          connected ? "bg-green-500" : pending ? "bg-amber-500" : "bg-neutral-400"
        }`}
      />
      {status || "unknown"}
    </span>
  );
}

export function CopyButton({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-ghost px-2.5 py-1 text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
    >
      {copied ? "Copied!" : label}
    </button>
  );
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-neutral-900 p-4 text-xs leading-relaxed text-neutral-100">
      <code>{children}</code>
    </pre>
  );
}
