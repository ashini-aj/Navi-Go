import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";
import { signToken, createCookieHeader } from "@/lib/auth";
import type { UserRole } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const [user] = await sql`
      SELECT id, email, password_hash, display_name, role, phone, photo_url
      FROM users WHERE email = ${email} LIMIT 1
    `;

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
      displayName: user.display_name,
    });

    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        role: user.role,
        phone: user.phone,
        photoUrl: user.photo_url,
      },
    });

    response.headers.set("Set-Cookie", createCookieHeader(token));
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to login. Please try again." }, { status: 500 });
  }
}
