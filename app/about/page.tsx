import type { Metadata } from "next";
import { Bus, CheckCircle, Globe, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "About | LankaBus",
};

export default function AboutPage() {
  const stats = [
    { label: "Cities Covered", value: "45+" },
    { label: "Daily Trips", value: "300+" },
    { label: "Registered Users", value: "12,000+" },
    { label: "Buses in Fleet", value: "850+" },
  ];

  const values = [
    { icon: Shield, title: "Safety First", desc: "All buses are registered and verified by the National Transport Commission of Sri Lanka." },
    { icon: Globe, title: "Island-Wide Coverage", desc: "From Colombo to Jaffna, from Kandy to Matara — we connect every corner of Sri Lanka." },
    { icon: CheckCircle, title: "Transparent Pricing", desc: "Fixed fares approved by the government. No surge pricing, no hidden fees." },
    { icon: Bus, title: "Modern Fleet", desc: "Our partner buses are regularly inspected to ensure passenger safety and comfort." },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="relative px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <span className="mb-4 inline-block rounded-full bg-yellow-400/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-yellow-300">
            Our Story
          </span>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Transforming bus travel <br className="hidden sm:block" /> in Sri Lanka
          </h1>
          <p className="text-lg text-slate-300">
            LankaBus is a digital ticketing platform built for Sri Lankans. We combine the convenience of online booking with the reliability of the National Transport Commission&apos;s registered operators.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/10 bg-slate-900/40 px-4 py-12">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-bold text-yellow-300">{value}</p>
              <p className="mt-1 text-sm text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-2xl font-semibold">What we stand for</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
                <Icon className="mb-3 h-6 w-6 text-yellow-300" />
                <h3 className="mb-2 font-semibold">{title}</h3>
                <p className="text-sm text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="border-t border-white/10 bg-slate-900/30 px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="mb-4 text-2xl font-semibold">Our mission</h2>
          <p className="text-slate-300">
            To make public bus transport in Sri Lanka as seamless as private car travel — through digital ticketing, real-time tracking, and transparent pricing.
          </p>
          <p className="mt-4 text-sm text-slate-400">
            Built with PostgreSQL, Next.js, and deployed on Vercel.
          </p>
        </div>
      </section>
    </div>
  );
}
