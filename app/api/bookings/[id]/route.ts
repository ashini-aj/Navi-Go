import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// PATCH /api/bookings/[id] - cancel a booking
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { status } = await req.json();

    // Only the booking owner or admin can update
    const [existing] = await sql`SELECT user_id FROM bookings WHERE id = ${id}`;
    if (!existing) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    if (session.role !== "admin" && existing.user_id !== session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [updated] = await sql`
      UPDATE bookings SET status = ${status ?? "cancelled"}
      WHERE id = ${id}
      RETURNING id, status, travel_date, seats, fare
    `;

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
