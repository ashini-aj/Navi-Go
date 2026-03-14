"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Bus, CalendarDays, Loader2, MapPin, Send, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { Booking } from "@/types";

// We alias Bus locally to avoid conflict with the icon
type BusData = {
  id: string;
  route_start?: string;
  route_end?: string;
  seats?: number;
  license_info?: string | null;
  owner_name?: string;
};

export default function DriverDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [myBus, setMyBus] = useState<BusData | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [alertMsg, setAlertMsg] = useState("");
  const [sendingAlert, setSendingAlert] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || role !== "driver")) {
      router.replace("/auth/login");
    }
  }, [user, role, authLoading, router]);

  useEffect(() => {
    if (user && role === "driver") {
      loadData();
    }
  }, [user, role]);

  const loadData = async () => {
    setFetching(true);
    try {
      const busRes = await fetch(`/api/buses?driverId=${user!.userId}`);
      const busData = await busRes.json();
      const bus: BusData | null = busData.data?.[0] ?? null;
      setMyBus(bus);
      if (bus) {
        const bookRes = await fetch(`/api/bookings?busId=${bus.id}`);
        const bookData = await bookRes.json();
        setBookings(bookData.data ?? []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleSendAlert = async (event: FormEvent) => {
    event.preventDefault();
    if (!alertMsg.trim()) return;
    setSendingAlert(true);
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: alertMsg }),
      });
      setAlertMsg("");
      setAlertSent(true);
      setTimeout(() => setAlertSent(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSendingAlert(false);
    }
  };

  if (authLoading || fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-300" />
      </div>
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const todayBookings = bookings.filter((b) => b.travel_date === todayStr && b.status !== "cancelled");
  const totalPassengers = todayBookings.reduce((s: number, b: Booking) => s + (b.seats?.length ?? 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Driver Dashboard</h1>
            <p className="text-sm text-slate-400">Welcome, {user?.displayName}</p>
          </div>
          <Bus className="h-8 w-8 text-yellow-300" />
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            { label: "My Bus", value: myBus?.license_info ?? "Not assigned", icon: Bus },
            { label: "Today's Passengers", value: totalPassengers, icon: Users },
            { label: "Today's Bookings", value: todayBookings.length, icon: CalendarDays },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <Icon className="mb-2 h-5 w-5 text-yellow-300" />
              <p className="text-xl font-bold">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Bus info */}
        {myBus ? (
          <div className="mb-8 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-medium"><Bus className="h-4 w-4 text-yellow-300" /> Assigned Bus</h2>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <div><span className="text-slate-400">Plate: </span>{myBus.license_info ?? "—"}</div>
              <div><span className="text-slate-400">Seats: </span>{myBus.seats ?? "—"}</div>
              <div><span className="text-slate-400">Route: </span>{myBus.route_start && myBus.route_end ? `${myBus.route_start} → ${myBus.route_end}` : "Unassigned"}</div>
              <div><span className="text-slate-400">Owner: </span>{myBus.owner_name ?? "—"}</div>
            </div>
          </div>
        ) : (
          <div className="mb-8 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-5 text-sm text-yellow-200">
            You have not been assigned a bus yet. Please contact your admin.
          </div>
        )}

        {/* Today's passengers */}
        <div className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-yellow-300" /> Today&apos;s Bookings</h2>
          {todayBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings for today.</p>
          ) : (
            <div className="space-y-2">
              {todayBookings.map((b: Booking) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{b.passenger_name ?? "Passenger"}</p>
                    <p className="text-xs text-slate-400">Seats: {b.seats?.join(", ")} · LKR {b.fare}</p>
                  </div>
                  <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-xs text-green-300">{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Emergency alert */}
        <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-red-300">
            <AlertTriangle className="h-4 w-4" /> Send Emergency Alert
          </h2>
          {alertSent && (
            <p className="mb-3 rounded-xl bg-green-500/20 px-4 py-2 text-sm text-green-300">Alert sent to admin!</p>
          )}
          <form onSubmit={handleSendAlert} className="flex gap-2">
            <input
              value={alertMsg}
              onChange={(e) => setAlertMsg(e.target.value)}
              placeholder="Describe the emergency..."
              className="flex-1 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm"
            />
            <button type="submit" disabled={sendingAlert} className="flex items-center gap-2 rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-400 disabled:opacity-50">
              {sendingAlert ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
