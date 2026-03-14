import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/earnings?ownerId=...
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const ownerId = searchParams.get("ownerId") ?? session.userId;

  // Owners can only see their own, admins can see all
  if (session.role !== "admin" && session.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const earnings = await sql`
      SELECT oe.*, b.license_info
      FROM owner_earnings oe
      LEFT JOIN buses b ON oe.bus_id = b.id
      WHERE oe.owner_id = ${ownerId}
      ORDER BY oe.created_at DESC
    `;
    return NextResponse.json({ data: earnings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch earnings" }, { status: 500 });
  }
}
