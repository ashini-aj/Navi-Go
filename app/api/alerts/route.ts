import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// POST /api/alerts - driver sends emergency alert
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "driver") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { message } = await req.json();
    if (!message) return NextResponse.json({ error: "Message is required" }, { status: 400 });

    const [alert] = await sql`
      INSERT INTO alerts (from_driver_id, message)
      VALUES (${session.userId}, ${message})
      RETURNING id, from_driver_id, message, resolved, created_at
    `;

    return NextResponse.json({ data: alert }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to send alert" }, { status: 500 });
  }
}

// GET /api/alerts (admin only)
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const alerts = await sql`
      SELECT a.*, u.display_name AS driver_name FROM alerts a
      LEFT JOIN users u ON a.from_driver_id = u.id
      ORDER BY a.created_at DESC
    `;
    return NextResponse.json({ data: alerts });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
  }
}
