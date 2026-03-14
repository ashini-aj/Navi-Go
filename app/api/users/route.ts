import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/users?role=driver - get users by role (admin only)
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");

  try {
    let users;
    if (role) {
      users = await sql`
        SELECT id, email, display_name, phone, role FROM users
        WHERE role = ${role} ORDER BY display_name
      `;
    } else {
      users = await sql`
        SELECT id, email, display_name, phone, role FROM users ORDER BY created_at DESC
      `;
    }
    return NextResponse.json({ data: users });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
