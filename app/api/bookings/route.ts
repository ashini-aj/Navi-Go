import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/bookings - get bookings (filtered by user, bus, or all for admin)
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const busId = searchParams.get("busId");

  try {
    let bookings;

    if (session.role === "admin") {
      bookings = await sql`
        SELECT bk.*, r.start_city, r.end_city, u.display_name AS passenger_display_name
        FROM bookings bk
        LEFT JOIN buses b ON bk.bus_id = b.id
        LEFT JOIN routes r ON b.route_id = r.id
        LEFT JOIN users u ON bk.user_id = u.id
        ORDER BY bk.created_at DESC
      `;
    } else if (busId) {
      bookings = await sql`
        SELECT bk.*, r.start_city, r.end_city
        FROM bookings bk
        LEFT JOIN buses b ON bk.bus_id = b.id
        LEFT JOIN routes r ON b.route_id = r.id
        WHERE bk.bus_id = ${busId}
        ORDER BY bk.travel_date DESC
      `;
    } else {
      const filterUserId = userId ?? session.userId;
      bookings = await sql`
        SELECT bk.*, r.start_city, r.end_city
        FROM bookings bk
        LEFT JOIN buses b ON bk.bus_id = b.id
        LEFT JOIN routes r ON b.route_id = r.id
        WHERE bk.user_id = ${filterUserId}
        ORDER BY bk.created_at DESC
      `;
    }

    return NextResponse.json({ data: bookings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

// POST /api/bookings - create a booking
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { busId, seats, travelDate, passengerName, phone, routeId } = await req.json();

    if (!busId || !seats?.length || !travelDate) {
      return NextResponse.json({ error: "busId, seats, and travelDate are required" }, { status: 400 });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(travelDate)) {
      return NextResponse.json({ error: "travelDate must be in YYYY-MM-DD format" }, { status: 400 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 14);
    const selectedDate = new Date(`${travelDate}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return NextResponse.json({ error: "Invalid travelDate" }, { status: 400 });
    }

    if (selectedDate < today || selectedDate > maxDate) {
      return NextResponse.json({ error: "Travel date must be within the next 14 days" }, { status: 400 });
    }

    // Check for already-booked seats
    const existingBookings = await sql`
      SELECT seats FROM bookings
      WHERE bus_id = ${busId} AND travel_date = ${travelDate} AND status = 'confirmed'
    `;

    const bookedSeats = (existingBookings as any[]).flatMap((b: { seats: number[] }) => b.seats);
    const conflictSeats = seats.filter((s: number) => bookedSeats.includes(s));

    if (conflictSeats.length > 0) {
      return NextResponse.json(
        { error: `Seats ${conflictSeats.join(", ")} are already booked for this date.` },
        { status: 409 }
      );
    }

    // Get fare from the route
    const [busInfo] = await sql`
      SELECT b.seats AS bus_seats, r.fare
      FROM buses b
      LEFT JOIN routes r ON b.route_id = r.id
      WHERE b.id = ${busId}
    `;

    const fare = busInfo ? Number(busInfo.fare) * seats.length : 0;

    const [booking] = await sql`
      INSERT INTO bookings (user_id, bus_id, seats, travel_date, fare, passenger_name, phone)
      VALUES (${session.userId}, ${busId}, ${seats}, ${travelDate}, ${fare}, ${passengerName ?? session.displayName ?? null}, ${phone ?? null})
      RETURNING id, user_id, bus_id, seats, travel_date, fare, status, passenger_name, phone, created_at
    `;

    // Record owner earning (10%)
    const [busOwner] = await sql`SELECT owner_id, route_id FROM buses WHERE id = ${busId}`;
    if (busOwner?.owner_id) {
      const earningAmount = Math.round(fare * 0.1);
      await sql`
        INSERT INTO owner_earnings (owner_id, bus_id, booking_id, travel_date, seat_count, gross_fare, percentage, amount)
        VALUES (${busOwner.owner_id}, ${busId}, ${booking.id}, ${travelDate}, ${seats.length}, ${fare}, 10, ${earningAmount})
      `;
    }

    return NextResponse.json({ data: booking }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
