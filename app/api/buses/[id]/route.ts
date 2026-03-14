import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";
import { getSession } from "@/lib/auth";

// DELETE /api/buses/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await sql`DELETE FROM buses WHERE id = ${id}`;
    return NextResponse.json({ message: "Bus deleted" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete bus" }, { status: 500 });
  }
}
