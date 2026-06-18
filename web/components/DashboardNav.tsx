"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/keys", label: "API keys" },
  { href: "/dashboard/sessions", label: "WhatsApp numbers" },
  { href: "/dashboard/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  const { account, logout } = useAuth();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-neutral-200 bg-white px-4 py-5">
      <Link href="/" className="mb-8 flex items-center gap-2 px-2 text-lg font-bold">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
          W
        </span>
        WAPI Cloud
      </Link>

      <nav className="flex-1 space-y-1">
        {links.map((l) => {
          const active =
            l.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-brand/10 text-brand-dark"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-neutral-200 pt-4">
        <div className="px-3 text-sm font-medium text-neutral-800">
          {account?.name}
        </div>
        <div className="px-3 text-xs text-neutral-500">{account?.email}</div>
        <button
          onClick={logout}
          className="btn-ghost mt-3 w-full justify-start"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
