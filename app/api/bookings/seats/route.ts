import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/bookings/seats?busId=...&date=... - get booked seats for a bus/date combo
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const busId = searchParams.get("busId");
  const date = searchParams.get("date");

  if (!busId || !date) {
    return NextResponse.json({ error: "busId and date are required" }, { status: 400 });
  }

  try {
    const bookings = await sql`
      SELECT seats FROM bookings
      WHERE bus_id = ${busId} AND travel_date = ${date} AND status = 'confirmed'
    `;

    const bookedSeats = (bookings as any[]).flatMap((b: { seats: number[] }) => b.seats);
    return NextResponse.json({ data: bookedSeats });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch seats" }, { status: 500 });
  }
}
