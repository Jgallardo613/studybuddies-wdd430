import { NextResponse } from "next/server";
import sql from "@/lib/db";
import { StudyGroup } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const groupId = parseInt(id);
    if (isNaN(groupId))
      return NextResponse.json({ error: "Invalid group ID" }, { status: 400 });

    const result = (await sql`
      SELECT * FROM study_groups WHERE id = ${groupId}
    `) as StudyGroup[];

    if (result.length === 0)
      return NextResponse.json({ error: "Study group not found" }, { status: 404 });

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error fetching study group:", error);
    return NextResponse.json({ error: "Failed to fetch study group" }, { status: 500 });
  }
}

// PUT and DELETE removed — issue #12 only requires GET and POST.
// Add them in a follow-up PR once session middleware exists for ownership checks.
