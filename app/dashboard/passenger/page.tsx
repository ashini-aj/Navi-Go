"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bus, CalendarDays, CheckCircle, Loader2, MapPin, TicketIcon, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Modal } from "@/components/ui/modal";
import TicketReceipt from "@/components/booking/TicketReceipt";
import type { Booking } from "@/types";

export default function PassengerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [fetching, setFetching] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth/login?redirect=/dashboard/passenger");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      setBookings(data.data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      if (res.ok) {
        await fetchBookings();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(null);
    }
  };

  const upcoming = bookings.filter((b) => b.status !== "cancelled");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  if (authLoading || fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">My Bookings</h1>
            <p className="text-sm text-slate-400">Welcome back, {user?.displayName}</p>
          </div>
          <Bus className="h-8 w-8 text-yellow-300" />
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total", value: bookings.length, icon: TicketIcon },
            { label: "Active", value: upcoming.length, icon: CheckCircle },
            { label: "Cancelled", value: cancelled.length, icon: XCircle },
            {
              label: "Spent",
              value: `LKR ${bookings
                .filter((b) => b.status !== "cancelled")
                .reduce((s: number, b: Booking) => s + (b.fare ?? 0), 0)
                .toLocaleString()}`,
              icon: CalendarDays,
            },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
              <Icon className="mb-2 h-5 w-5 text-yellow-300" />
              <p className="text-xl font-bold">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Active bookings */}
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">Active bookings</h2>
        {upcoming.length === 0 ? (
          <div className="mb-8 rounded-2xl border border-white/10 bg-slate-900/40 p-8 text-center text-slate-400">
            <TicketIcon className="mx-auto mb-3 h-10 w-10 opacity-30" />
            <p>No active bookings. <a href="/routes" className="text-yellow-300 underline">Find a route</a>.</p>
          </div>
        ) : (
          <div className="mb-8 space-y-4">
            {upcoming.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onView={() => setSelectedBooking(b)}
                onCancel={() => handleCancel(b.id)}
                cancelling={cancelling === b.id}
              />
            ))}
          </div>
        )}

        {/* Cancelled */}
        {cancelled.length > 0 && (
          <>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">Cancelled</h2>
            <div className="space-y-4">
              {cancelled.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  onView={() => setSelectedBooking(b)}
                  onCancel={() => {}}
                  cancelling={false}
                  isCancelled
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Ticket modal */}
      {selectedBooking && (
        <Modal open={!!selectedBooking} onClose={() => setSelectedBooking(null)}>
          <TicketReceipt
            bookingId={selectedBooking.id}
            passenger={selectedBooking.passenger_name}
            route={selectedBooking.start_city && selectedBooking.end_city ? { start: selectedBooking.start_city, end: selectedBooking.end_city } : null}
            travelDate={selectedBooking.travel_date}
            seats={selectedBooking.seats ?? []}
            totalFare={selectedBooking.fare ?? 0}
          />
        </Modal>
      )}
    </div>
  );
}

function BookingCard({
  booking,
  onView,
  onCancel,
  cancelling,
  isCancelled = false,
}: {
  booking: Booking;
  onView: () => void;
  onCancel: () => void;
  cancelling: boolean;
  isCancelled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:flex-row sm:items-center">
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2 text-sm font-medium">
          <MapPin className="h-4 w-4 text-yellow-300" />
          {booking.start_city ?? "?"} → {booking.end_city ?? "?"}
        </div>
        <div className="text-xs text-slate-400">
          {booking.travel_date} · Seats: {booking.seats?.join(", ")} · LKR {booking.fare?.toLocaleString()}
        </div>
        <div className="text-xs text-slate-500">#{booking.id.slice(-8).toUpperCase()}</div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onView}
          className="rounded-full border border-yellow-300/40 px-4 py-1.5 text-xs text-yellow-200 transition hover:bg-yellow-300/10"
        >
          View ticket
        </button>
        {!isCancelled && (
          <button
            onClick={onCancel}
            disabled={cancelling}
            className="rounded-full border border-red-400/30 px-4 py-1.5 text-xs text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
          >
            {cancelling ? <Loader2 className="h-3 w-3 animate-spin" /> : "Cancel"}
          </button>
        )}
        {isCancelled && (
          <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs text-red-300">Cancelled</span>
        )}
      </div>
    </div>
  );
}
