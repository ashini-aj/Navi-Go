import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// POST /api/feedback
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const { email, category, message, userId } = await req.json();

    if (!email || !message) {
      return NextResponse.json({ error: "Email and message are required" }, { status: 400 });
    }

    const validCategories = ["complaint", "feedback", "support"];
    const cat = validCategories.includes(category) ? category : "feedback";

    const [feedback] = await sql`
      INSERT INTO feedback (user_id, email, category, message)
      VALUES (${session?.userId ?? userId ?? null}, ${email}, ${cat}, ${message})
      RETURNING id, email, category, message, created_at
    `;

    return NextResponse.json({ data: feedback }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }
}

// GET /api/feedback (admin only)
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const feedbacks = await sql`
      SELECT f.*, u.display_name FROM feedback f
      LEFT JOIN users u ON f.user_id = u.id
      ORDER BY f.created_at DESC
    `;
    return NextResponse.json({ data: feedbacks });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch feedback" }, { status: 500 });
  }
}
