"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import DashboardNav from "@/components/DashboardNav";
import { Spinner } from "@/components/ui";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { account, loading } = useAuth();

  useEffect(() => {
    if (!loading && !account) router.replace("/login");
  }, [loading, account, router]);

  if (loading || !account) {
    return (
      <div className="grid min-h-screen place-items-center text-neutral-500">
        <Spinner className="text-brand" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <DashboardNav />
      <main className="flex-1 overflow-y-auto px-8 py-8">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
