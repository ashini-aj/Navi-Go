import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/users/[id] - get a single user profile
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [user] = await sql`
      SELECT id, email, display_name, phone, photo_url, role, created_at
      FROM users WHERE id = ${id} LIMIT 1
    `;
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ data: user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

// PATCH /api/users/[id] - update user profile
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.userId !== id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { displayName, phone, photoUrl, currentPassword, newPassword } = await req.json();

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password required" }, { status: 400 });
      }
      const [user] = await sql`SELECT password_hash FROM users WHERE id = ${id}`;
      const isValid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isValid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
      const newHash = await bcrypt.hash(newPassword, 12);
      await sql`UPDATE users SET password_hash = ${newHash} WHERE id = ${id}`;
    }

    const [updated] = await sql`
      UPDATE users SET
        display_name = COALESCE(${displayName ?? null}, display_name),
        phone = COALESCE(${phone ?? null}, phone),
        photo_url = COALESCE(${photoUrl ?? null}, photo_url)
      WHERE id = ${id}
      RETURNING id, email, display_name, phone, photo_url, role
    `;

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
