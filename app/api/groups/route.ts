import { NextResponse } from "next/server";
import sql from "@/lib/db";
import { StudyGroup } from "@/lib/types";

export async function GET() {
  try {
    const groups = (await sql`
      SELECT * FROM study_groups ORDER BY created_at DESC
    `) as StudyGroup[];
    return NextResponse.json(groups);
  } catch (error) {
    console.error("Error fetching study groups:", error);
    return NextResponse.json({ error: "Failed to fetch study groups" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { name, description, subject, owner_id } = body as {
      name?: unknown; description?: unknown; subject?: unknown; owner_id?: unknown;
    };

    if (typeof name !== "string" || !name.trim())
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    if (typeof subject !== "string" || !subject.trim())
      return NextResponse.json({ error: "subject is required" }, { status: 400 });
    if (typeof owner_id !== "number")
      return NextResponse.json({ error: "owner_id must be a number" }, { status: 400 });

    // TODO: Once session auth is wired, derive owner_id from session cookie instead of request body.
    const result = (await sql`
      INSERT INTO study_groups (name, description, subject, owner_id)
      VALUES (${name.trim()}, ${typeof description === "string" ? description : null}, ${subject.trim()}, ${owner_id})
      RETURNING *
    `) as StudyGroup[];

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Error creating study group:", error);
    return NextResponse.json({ error: "Failed to create study group" }, { status: 500 });
  }
}
