import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/routes/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [route] = await sql`
      SELECT id, start_city, end_city, fare, stops, created_at
      FROM routes WHERE id = ${id} LIMIT 1
    `;
    if (!route) return NextResponse.json({ error: "Route not found" }, { status: 404 });
    return NextResponse.json({ data: route });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch route" }, { status: 500 });
  }
}

// PATCH /api/routes/[id] - update route (admin only)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { startCity, endCity, fare, stops } = await req.json();
    const stopsArray = Array.isArray(stops) ? stops : undefined;

    const [route] = await sql`
      UPDATE routes SET
        start_city = COALESCE(${startCity ?? null}, start_city),
        end_city = COALESCE(${endCity ?? null}, end_city),
        fare = COALESCE(${fare != null ? Number(fare) : null}, fare),
        stops = COALESCE(${stopsArray ?? null}, stops)
      WHERE id = ${id}
      RETURNING id, start_city, end_city, fare, stops
    `;

    return NextResponse.json({ data: route });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update route" }, { status: 500 });
  }
}

// DELETE /api/routes/[id] - delete route (admin only)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await sql`DELETE FROM routes WHERE id = ${id}`;
    return NextResponse.json({ message: "Route deleted" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete route" }, { status: 500 });
  }
}
