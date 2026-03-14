"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types";

const roleRoutes: Record<UserRole, string> = {
  passenger: "/dashboard/passenger",
  driver: "/dashboard/driver",
  owner: "/dashboard/owner",
  admin: "/dashboard/admin",
};

export default function DashboardPage() {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/auth/login?redirect=/dashboard");
      } else if (role) {
        router.replace(roleRoutes[role] ?? "/auth/login");
      }
    }
  }, [user, role, loading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950">
      <p className="text-slate-400 animate-pulse">Redirecting to your dashboard…</p>
    </div>
  );
}
