"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bus, Search } from "lucide-react";
import type { Route } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadRoutes = async () => {
      try {
        const res = await fetch("/api/routes");
        const data = await res.json();
        setRoutes(data.data ?? []);
      } catch (error) {
        console.error("Failed to load routes", error);
      } finally {
        setLoading(false);
      }
    };
    void loadRoutes();
  }, []);

  const filteredRoutes = useMemo(() => {
    if (!searchTerm) return routes.slice(0, 6);
    const term = searchTerm.toLowerCase();
    return routes.filter(
      (route) =>
        route.start_city.toLowerCase().includes(term) ||
        route.end_city.toLowerCase().includes(term) ||
        (route.stops ?? []).some((stop) => stop.toLowerCase().includes(term))
    );
  }, [routes, searchTerm]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-10 left-1/4 h-64 w-64 rounded-full bg-yellow-500/20 blur-3xl" />
          <div className="absolute bottom-10 right-1/5 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
        <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center gap-10 px-4 py-20 text-center">
          <div className="flex flex-col gap-6">
            <span className="mx-auto inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm text-yellow-300">
              <Bus className="h-4 w-4" /> Smart travel across Sri Lanka
            </span>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
              Discover buses, book seats, and travel with confidence
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-slate-200/80">
              Plan your journey across the island with bilingual route search, seat availability,
              and secure ticket confirmations delivered straight to your phone.
            </p>
          </div>

          <div className="w-full max-w-3xl rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur">
            <h2 className="text-left text-lg font-semibold text-white">Search for a bus</h2>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row">
              <label className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-left text-sm text-slate-300 focus-within:border-yellow-400">
                <Search className="h-5 w-5 text-yellow-300" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Origin, destination, or stop"
                  className="flex-1 bg-transparent text-base text-white outline-none placeholder:text-slate-500"
                />
              </label>
              <button
                onClick={() =>
                  router.push(
                    "/routes" + (searchTerm ? `?q=${encodeURIComponent(searchTerm)}` : "")
                  )
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-base font-semibold text-slate-900 transition hover:bg-yellow-300"
              >
                Search buses
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              සෙවුම් පටිති සින්හලෙන් හෝ ඉංග්‍රීසියෙන් භාවිතා කරන්න – Search in Sinhala or English.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-950/80">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-white">Featured routes</h2>
              <p className="text-sm text-slate-400">
                Real-time availability from Sri Lanka Transport Board operators
              </p>
            </div>
            <Link
              href="/routes"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-yellow-400 hover:text-yellow-300"
            >
              View all routes <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-800/60" />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredRoutes.map((route) => (
                <article
                  key={route.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg transition hover:border-yellow-400/60"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-white">
                      {route.start_city} → {route.end_city}
                    </h3>
                    <p className="text-sm text-slate-300">
                      Fare: රු {Number(route.fare).toLocaleString("si-LK")}
                    </p>
                    <p className="text-xs text-slate-400">
                      {route.stops?.length ? route.stops.join(" • ") : "Direct route"}
                    </p>
                  </div>
                  <Link
                    href={`/booking/${route.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-yellow-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-yellow-300"
                  >
                    Book now <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-10 text-center text-2xl font-semibold text-white">How it works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { step: "1", title: "Search a route", desc: "Browse routes by origin, destination, or stop name." },
              { step: "2", title: "Pick your seats", desc: "View seat availability and select your preferred seats." },
              { step: "3", title: "Confirm & travel", desc: "Enter your details, confirm booking, and travel with your digital ticket." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-lg font-bold text-slate-900">
                  {step}
                </div>
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
