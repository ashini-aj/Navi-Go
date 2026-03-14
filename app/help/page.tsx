import type { Metadata } from "next";
import { BookOpen, Bus, CreditCard, HelpCircle, LifeBuoy, MapPin, Ticket, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Help Center | LankaBus",
};

const faqs = [
  {
    q: "How do I book a bus ticket?",
    a: "Go to the Routes page, find your route, select a departure date, choose available seats and complete the payment form.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes — visit your passenger dashboard, find the booking and click Cancel. Cancellations are free if done more than 2 hours before departure.",
  },
  {
    q: "How do I view my ticket?",
    a: "In your passenger dashboard, click 'View ticket' next to any booking to display the digital ticket with QR code.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept Visa and Mastercard credit/debit cards. Bank transfers and mobile payments are coming soon.",
  },
  {
    q: "How do I register as a driver or fleet owner?",
    a: "Use the Register page and select your role. Drivers and owners must be verified by an admin before full access is granted.",
  },
  {
    q: "How are fares calculated?",
    a: "Fares are set per route based on the National Transport Commission approved tariff. The per-seat fare is fixed and shown before booking.",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Hero */}
      <section className="px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <LifeBuoy className="mx-auto mb-4 h-12 w-12 text-yellow-300" />
          <h1 className="mb-4 text-4xl font-bold">Help Center</h1>
          <p className="text-slate-300">Find answers to common questions about booking, payments, and account management.</p>
        </div>
      </section>

      {/* Quick links */}
      <section className="px-4 pb-12">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: Ticket, label: "Booking", href: "/routes" },
            { icon: CreditCard, label: "Payments", href: "#faq" },
            { icon: Users, label: "Account", href: "/account" },
            { icon: Bus, label: "Track bus", href: "/track" },
          ].map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 transition hover:border-yellow-400/40 hover:text-yellow-300"
            >
              <Icon className="h-6 w-6" />
              {label}
            </a>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-4 pb-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 flex items-center gap-2 text-xl font-semibold">
            <HelpCircle className="h-5 w-5 text-yellow-300" /> Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map(({ q, a }) => (
              <div key={q} className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                <p className="mb-2 font-medium">{q}</p>
                <p className="text-sm text-slate-300">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Still need help */}
      <section className="border-t border-white/10 bg-slate-900/30 px-4 py-16 text-center">
        <MapPin className="mx-auto mb-4 h-8 w-8 text-yellow-300" />
        <h2 className="mb-2 text-xl font-semibold">Still need help?</h2>
        <p className="mb-6 text-sm text-slate-400">Our support team is available Monday to Saturday, 8am–8pm.</p>
        <a href="/contact" className="inline-flex items-center gap-2 rounded-full bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-yellow-300">
          <BookOpen className="h-4 w-4" /> Contact support
        </a>
      </section>
    </div>
  );
}
