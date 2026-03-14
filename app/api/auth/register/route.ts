import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";
import { signToken, createCookieHeader } from "@/lib/auth";
import type { UserRole } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { email, password, displayName, role, phone } = await req.json();

    if (!email || !password || !displayName) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const validRoles: UserRole[] = ["passenger", "driver", "owner", "admin"];
    const userRole: UserRole = validRoles.includes(role) ? role : "passenger";

    // Check if email already exists
    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await sql`
      INSERT INTO users (email, password_hash, display_name, phone, role)
      VALUES (${email}, ${passwordHash}, ${displayName}, ${phone ?? null}, ${userRole})
      RETURNING id, email, display_name, role, phone, photo_url
    `;

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
      displayName: user.display_name,
    });

    const response = NextResponse.json({
      message: "Account created successfully",
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        role: user.role,
        phone: user.phone,
      },
    });

    response.headers.set("Set-Cookie", createCookieHeader(token));
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Unable to create account. Please try again." }, { status: 500 });
  }
}
