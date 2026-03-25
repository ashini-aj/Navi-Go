import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/buses - list all buses with joins
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const routeId = searchParams.get("routeId");
  const driverId = searchParams.get("driverId");
  const ownerId = searchParams.get("ownerId");

  try {
    let buses;
    if (routeId) {
      buses = await sql`
        SELECT b.*, r.start_city, r.end_city, r.fare,
               ud.display_name AS driver_name, uo.display_name AS owner_name
        FROM buses b
        LEFT JOIN routes r ON b.route_id = r.id
        LEFT JOIN users ud ON b.driver_id = ud.id
        LEFT JOIN users uo ON b.owner_id = uo.id
        WHERE b.route_id = ${routeId}
        ORDER BY b.created_at DESC
      `;
    } else if (driverId) {
      buses = await sql`
        SELECT b.*, r.start_city, r.end_city, r.fare,
               ud.display_name AS driver_name, uo.display_name AS owner_name
        FROM buses b
        LEFT JOIN routes r ON b.route_id = r.id
        LEFT JOIN users ud ON b.driver_id = ud.id
        LEFT JOIN users uo ON b.owner_id = uo.id
        WHERE b.driver_id = ${driverId}
        ORDER BY b.created_at DESC
      `;
    } else if (ownerId) {
      buses = await sql`
        SELECT b.*, r.start_city, r.end_city, r.fare,
               ud.display_name AS driver_name, uo.display_name AS owner_name
        FROM buses b
        LEFT JOIN routes r ON b.route_id = r.id
        LEFT JOIN users ud ON b.driver_id = ud.id
        LEFT JOIN users uo ON b.owner_id = uo.id
        WHERE b.owner_id = ${ownerId}
        ORDER BY b.created_at DESC
      `;
    } else {
      buses = await sql`
        SELECT b.*, r.start_city, r.end_city, r.fare,
               ud.display_name AS driver_name, uo.display_name AS owner_name
        FROM buses b
        LEFT JOIN routes r ON b.route_id = r.id
        LEFT JOIN users ud ON b.driver_id = ud.id
        LEFT JOIN users uo ON b.owner_id = uo.id
        ORDER BY b.created_at DESC
      `;
    }
    return NextResponse.json({ data: buses });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch buses" }, { status: 500 });
  }
}

// POST /api/buses - create a bus (admin only)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const routeId = body.routeId ?? body.route_id;
    const driverId = body.driverId ?? body.driver_id;
    const ownerId = body.ownerId ?? body.owner_id;
    const seats = body.seats;
    const licenseInfo = body.licenseInfo ?? body.license_info;

    if (!driverId || !ownerId) {
      return NextResponse.json({ error: "driverId and ownerId are required" }, { status: 400 });
    }

    const [bus] = await sql`
      INSERT INTO buses (route_id, driver_id, owner_id, seats, license_info)
      VALUES (${routeId ?? null}, ${driverId}, ${ownerId}, ${seats ?? 50}, ${licenseInfo ?? null})
      RETURNING id, route_id, driver_id, owner_id, seats, license_info, created_at
    `;

    return NextResponse.json({ data: bus }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create bus" }, { status: 500 });
  }
}
