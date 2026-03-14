"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bus, CalendarDays, DollarSign, Loader2, TrendingUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { OwnerEarning } from "@/types";

type BusData = {
  id: string;
  route_start?: string;
  route_end?: string;
  seats?: number;
  license_info?: string | null;
  driver_name?: string;
};

export default function OwnerDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [buses, setBuses] = useState<BusData[]>([]);
  const [earnings, setEarnings] = useState<OwnerEarning[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || role !== "owner")) {
      router.replace("/auth/login");
    }
  }, [user, role, authLoading, router]);

  useEffect(() => {
    if (user && role === "owner") {
      loadData();
    }
  }, [user, role]);

  const loadData = async () => {
    setFetching(true);
    try {
      const [busRes, earnRes] = await Promise.all([
        fetch(`/api/buses?ownerId=${user!.userId}`),
        fetch(`/api/earnings?ownerId=${user!.userId}`),
      ]);
      const busData = await busRes.json();
      const earnData = await earnRes.json();
      setBuses(busData.data ?? []);
      setEarnings(earnData.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  if (authLoading || fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-300" />
      </div>
    );
  }

  const totalEarnings = earnings.reduce((s: number, e: OwnerEarning) => s + (e.amount ?? 0), 0);
  const totalSeats = earnings.reduce((s: number, e: OwnerEarning) => s + (e.seat_count ?? 0), 0);
  const totalGross = earnings.reduce((s: number, e: OwnerEarning) => s + (e.gross_fare ?? 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Fleet Owner Dashboard</h1>
            <p className="text-sm text-slate-400">Welcome, {user?.displayName}</p>
          </div>
          <TrendingUp className="h-8 w-8 text-yellow-300" />
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "My Buses", value: buses.length, icon: Bus },
            { label: "Seats Sold", value: totalSeats, icon: CalendarDays },
            { label: "Gross Revenue", value: `LKR ${totalGross.toLocaleString()}`, icon: DollarSign },
            { label: "My Earnings (10%)", value: `LKR ${totalEarnings.toLocaleString()}`, icon: TrendingUp },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <Icon className="mb-2 h-5 w-5 text-yellow-300" />
              <p className="text-xl font-bold">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* My buses */}
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">My Fleet</h2>
        {buses.length === 0 ? (
          <div className="mb-8 rounded-2xl border border-white/10 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
            No buses assigned to you yet.
          </div>
        ) : (
          <div className="mb-8 grid gap-3 sm:grid-cols-2">
            {buses.map((b) => (
              <div key={b.id} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                <p className="font-medium">{b.license_info ?? "No plate"}</p>
                <p className="text-xs text-slate-400">
                  Route: {b.route_start && b.route_end ? `${b.route_start} → ${b.route_end}` : "Unassigned"}
                </p>
                <p className="text-xs text-slate-400">Driver: {b.driver_name ?? "None"} · Seats: {b.seats ?? "—"}</p>
              </div>
            ))}
          </div>
        )}

        {/* Earnings table */}
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">Earnings History</h2>
        {earnings.length === 0 ? (
          <p className="text-sm text-slate-500">No earnings recorded yet.</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-slate-900/80 text-left text-xs text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Your 10%</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e: OwnerEarning) => (
                  <tr key={e.id} className="border-b border-white/5 bg-slate-900/40 hover:bg-slate-900/60">
                    <td className="px-4 py-3 text-slate-300">{e.travel_date ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-300">{e.route ?? "—"}</td>
                    <td className="px-4 py-3">{e.seat_count}</td>
                    <td className="px-4 py-3">LKR {e.gross_fare.toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium text-yellow-300">LKR {e.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
