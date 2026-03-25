"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle, Bus, Loader2, MapPin, Plus, RefreshCw, Route, Trash2, Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { Bus as BusType, Route as RouteType, UserProfile, Alert, Feedback } from "@/types";

type Tab = "routes" | "buses" | "drivers" | "alerts" | "feedback";

export default function AdminDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("routes");

  // Data
  const [routes, setRoutes] = useState<RouteType[]>([]);
  const [buses, setBuses] = useState<BusType[]>([]);
  const [drivers, setDrivers] = useState<UserProfile[]>([]);
  const [owners, setOwners] = useState<UserProfile[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [fetching, setFetching] = useState(false);

  // Route form
  const [startCity, setStartCity] = useState("");
  const [endCity, setEndCity] = useState("");
  const [fare, setFare] = useState("");
  const [savingRoute, setSavingRoute] = useState(false);

  // Bus form
  const [busRouteId, setBusRouteId] = useState("");
  const [busDriverId, setBusDriverId] = useState("");
  const [busOwnerId, setBusOwnerId] = useState("");
  const [busSeats, setBusSeats] = useState("50");
  const [busLicense, setBusLicense] = useState("");
  const [savingBus, setSavingBus] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || role !== "admin")) {
      router.replace("/auth/login");
    }
  }, [user, role, authLoading, router]);

  useEffect(() => {
    if (user && role === "admin") {
      loadAll();
    }
  }, [user, role]);

  const loadAll = async () => {
    setFetching(true);
    try {
      const [r, b, d, o, a, f] = await Promise.all([
        fetch("/api/routes").then((res) => res.json()),
        fetch("/api/buses").then((res) => res.json()),
        fetch("/api/users?role=driver").then((res) => res.json()),
        fetch("/api/users?role=owner").then((res) => res.json()),
        fetch("/api/alerts").then((res) => res.json()),
        fetch("/api/feedback").then((res) => res.json()),
      ]);
      setRoutes(r.data ?? []);
      setBuses(b.data ?? []);
      setDrivers(d.data ?? []);
      setOwners(o.data ?? []);
      setAlerts(a.data ?? []);
      setFeedback(f.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleSaveRoute = async (event: FormEvent) => {
    event.preventDefault();
    setSavingRoute(true);
    setFormError(null);
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startCity, endCity, fare: Number(fare) }),
      });
      if (res.ok) {
        setStartCity(""); setEndCity(""); setFare("");
        await loadAll();
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error ?? "Could not save route.");
      }
    } catch (err) {
      console.error(err);
      setFormError("Could not save route.");
    } finally {
      setSavingRoute(false);
    }
  };

  const handleDeleteRoute = async (id: string) => {
    if (!confirm("Delete this route?")) return;
    try {
      await fetch(`/api/routes/${id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveBus = async (event: FormEvent) => {
    event.preventDefault();
    setSavingBus(true);
    setFormError(null);
    try {
      const res = await fetch("/api/buses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: busRouteId || null,
          driverId: busDriverId || null,
          ownerId: busOwnerId || null,
          seats: Number(busSeats),
          licenseInfo: busLicense || null,
        }),
      });
      if (res.ok) {
        setBusRouteId(""); setBusDriverId(""); setBusOwnerId(""); setBusSeats("50"); setBusLicense("");
        await loadAll();
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error ?? "Could not save bus.");
      }
    } catch (err) {
      console.error(err);
      setFormError("Could not save bus.");
    } finally {
      setSavingBus(false);
    }
  };

  const handleDeleteBus = async (id: string) => {
    if (!confirm("Delete this bus?")) return;
    try {
      await fetch(`/api/buses/${id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      console.error(err);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-300" />
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "routes", label: "Routes", icon: <Route className="h-4 w-4" /> },
    { id: "buses", label: "Buses", icon: <Bus className="h-4 w-4" /> },
    { id: "drivers", label: "Drivers", icon: <Users className="h-4 w-4" /> },
    { id: "alerts", label: "Alerts", icon: <AlertTriangle className="h-4 w-4" /> },
    { id: "feedback", label: "Feedback", icon: <MapPin className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <p className="text-sm text-slate-400">Manage routes, buses, drivers and alerts</p>
          </div>
          <button onClick={loadAll} disabled={fetching} className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 hover:text-white">
            <RefreshCw className={`h-4 w-4 ${fetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {formError && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {formError}
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Routes", value: routes.length },
            { label: "Buses", value: buses.length },
            { label: "Drivers", value: drivers.length },
            { label: "Open Alerts", value: alerts.filter((a) => !a.resolved).length },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <p className="text-2xl font-bold text-yellow-300">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/40 p-2">
          {tabs.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm transition ${tab === id ? "bg-yellow-400 font-medium text-slate-900" : "text-slate-400 hover:text-white"}`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Routes tab */}
        {tab === "routes" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-3">
              {routes.length === 0 && <p className="text-slate-500">No routes yet.</p>}
              {routes.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3">
                  <div>
                    <p className="font-medium">{r.start_city} → {r.end_city}</p>
                    <p className="text-xs text-slate-400">LKR {r.fare}</p>
                  </div>
                  <button onClick={() => handleDeleteRoute(r.id)} className="rounded-lg p-2 text-red-400 hover:bg-red-400/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleSaveRoute} className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-medium"><Plus className="h-4 w-4 text-yellow-300" /> Add Route</h3>
              <input value={startCity} onChange={(e) => setStartCity(e.target.value)} required placeholder="From (e.g. Colombo)" className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm" />
              <input value={endCity} onChange={(e) => setEndCity(e.target.value)} required placeholder="To (e.g. Kandy)" className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm" />
              <input value={fare} onChange={(e) => setFare(e.target.value)} required type="number" placeholder="Fare (LKR)" className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm" />
              <button type="submit" disabled={savingRoute} className="flex w-full items-center justify-center gap-2 rounded-full bg-yellow-400 py-2 text-sm font-medium text-slate-900 hover:bg-yellow-300">
                {savingRoute ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save route"}
              </button>
            </form>
          </div>
        )}

        {/* Buses tab */}
        {tab === "buses" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-3">
              {buses.length === 0 && <p className="text-slate-500">No buses yet.</p>}
              {buses.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3">
                  <div>
                    <p className="font-medium">{b.license_info ?? "No license"}</p>
                    <p className="text-xs text-slate-400">
                      Route: {b.route_start && b.route_end ? `${b.route_start} → ${b.route_end}` : "Unassigned"} · Seats: {b.seats} · Driver: {b.driver_name ?? "None"} · Owner: {b.owner_name ?? "None"}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteBus(b.id)} className="rounded-lg p-2 text-red-400 hover:bg-red-400/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleSaveBus} className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-medium"><Plus className="h-4 w-4 text-yellow-300" /> Add Bus</h3>
              <select value={busRouteId} onChange={(e) => setBusRouteId(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm">
                <option value="">Select route</option>
                {routes.map((r) => <option key={r.id} value={r.id}>{r.start_city} → {r.end_city}</option>)}
              </select>
              <select value={busDriverId} onChange={(e) => setBusDriverId(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm">
                <option value="">Select driver</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.display_name ?? d.email}</option>)}
              </select>
              <select value={busOwnerId} onChange={(e) => setBusOwnerId(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm">
                <option value="">Select owner</option>
                {owners.map((o) => <option key={o.id} value={o.id}>{o.display_name ?? o.email}</option>)}
              </select>
              <input value={busSeats} onChange={(e) => setBusSeats(e.target.value)} type="number" min={1} max={100} placeholder="Seats" className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm" />
              <input value={busLicense} onChange={(e) => setBusLicense(e.target.value)} placeholder="License plate (e.g. NB-1234)" className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-sm" />
              <button type="submit" disabled={savingBus} className="flex w-full items-center justify-center gap-2 rounded-full bg-yellow-400 py-2 text-sm font-medium text-slate-900 hover:bg-yellow-300">
                {savingBus ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save bus"}
              </button>
            </form>
          </div>
        )}

        {/* Drivers tab */}
        {tab === "drivers" && (
          <div className="space-y-3">
            {drivers.length === 0 && <p className="text-slate-500">No drivers registered yet.</p>}
            {drivers.map((d) => (
              <div key={d.id} className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3">
                <p className="font-medium">{d.display_name ?? "—"}</p>
                <p className="text-xs text-slate-400">{d.email} · {d.phone ?? "No phone"}</p>
              </div>
            ))}
          </div>
        )}

        {/* Alerts tab */}
        {tab === "alerts" && (
          <div className="space-y-3">
            {alerts.length === 0 && <p className="text-slate-500">No alerts.</p>}
            {alerts.map((a) => (
              <div key={a.id} className={`rounded-xl border px-4 py-3 ${a.resolved ? "border-white/10 bg-slate-900/40 opacity-60" : "border-red-400/30 bg-red-400/10"}`}>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  {a.driver_name ?? "Driver"} — {a.message}
                </div>
                <p className="text-xs text-slate-400">{new Date(a.created_at ?? "").toLocaleString()} · {a.resolved ? "Resolved" : "Open"}</p>
              </div>
            ))}
          </div>
        )}

        {/* Feedback tab */}
        {tab === "feedback" && (
          <div className="space-y-3">
            {feedback.length === 0 && <p className="text-slate-500">No feedback yet.</p>}
            {feedback.map((f) => (
              <div key={f.id} className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{f.email}</p>
                  <span className="rounded-full bg-yellow-400/20 px-2 py-0.5 text-xs text-yellow-300">{f.category}</span>
                </div>
                <p className="mt-1 text-sm text-slate-300">{f.message}</p>
                <p className="text-xs text-slate-500">{new Date(f.created_at ?? "").toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
