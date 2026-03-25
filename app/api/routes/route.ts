import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/routes - list all routes
export async function GET() {
  try {
    const routes = await sql`
      SELECT id, start_city, end_city, fare, stops, created_at
      FROM routes ORDER BY start_city, end_city
    `;
    return NextResponse.json({ data: routes });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch routes" }, { status: 500 });
  }
}

// POST /api/routes - create a route (admin only)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const startCity = body.startCity ?? body.start_city;
    const endCity = body.endCity ?? body.end_city;
    const fare = body.fare;
    const stops = body.stops;

    if (!startCity || !endCity || fare === undefined) {
      return NextResponse.json({ error: "startCity, endCity, and fare are required" }, { status: 400 });
    }

    const stopsArray = Array.isArray(stops) ? stops : [];

    const [route] = await sql`
      INSERT INTO routes (start_city, end_city, fare, stops)
      VALUES (${startCity}, ${endCity}, ${Number(fare)}, ${stopsArray})
      RETURNING id, start_city, end_city, fare, stops, created_at
    `;

    return NextResponse.json({ data: route }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create route" }, { status: 500 });
  }
}
