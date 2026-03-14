"use client";

import { FormEvent, useState } from "react";
import { Mail, MessageSquare, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<"complaint" | "feedback" | "support">("feedback");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, category, message }),
      });
      if (res.ok) {
        setSent(true);
        setEmail(""); setMessage(""); setCategory("feedback");
      } else {
        const data = await res.json();
        setError(data.error ?? "Failed to send message. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-yellow-400/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-yellow-300">
            Get in touch
          </span>
          <h1 className="mb-4 text-4xl font-bold">Contact LankaBus</h1>
          <p className="text-slate-300">
            Have a complaint, suggestion or need support? Send us a message and our team will respond within 24 hours.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-4xl gap-8 px-4 pb-20 lg:grid-cols-5">
        {/* Contact info */}
        <div className="space-y-5 lg:col-span-2">
          {[
            { icon: Mail, label: "Email", value: "support@lankabus.lk" },
            { icon: Phone, label: "Hotline", value: "+94 11 234 5678" },
            { icon: MessageSquare, label: "Hours", value: "Mon–Sat, 8am–8pm" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10">
                <Icon className="h-5 w-5 text-yellow-300" />
              </div>
              <div>
                <p className="text-xs text-slate-400">{label}</p>
                <p className="text-sm font-medium">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-3">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-green-400/20 bg-green-400/5 p-8 text-center">
              <MessageSquare className="mb-4 h-12 w-12 text-green-300" />
              <h2 className="text-xl font-semibold">Message sent!</h2>
              <p className="mt-2 text-sm text-slate-400">We&apos;ll respond to {email} within 24 hours.</p>
              <button onClick={() => setSent(false)} className="mt-6 rounded-full bg-yellow-400 px-5 py-2 text-sm font-medium text-slate-900">
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
              {error && <p className="rounded-xl bg-red-500/20 px-4 py-2 text-sm text-red-200">{error}</p>}

              <label className="flex flex-col gap-2 text-sm">
                Your email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5"
                  placeholder="you@example.com"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm">
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5"
                >
                  <option value="feedback">General feedback</option>
                  <option value="complaint">Complaint</option>
                  <option value="support">Technical support</option>
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm">
                Message
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  className="resize-none rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5"
                  placeholder="Describe your issue or feedback..."
                />
              </label>

              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-yellow-400 py-3 text-sm font-semibold text-slate-900 hover:bg-yellow-300 disabled:opacity-60"
              >
                <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
