import { NextResponse } from "next/server";
import { getGroupsPaginated } from "@/lib/groups";
import sql from "@/lib/db";
import { StudyGroup } from "@/lib/types";


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const subject = searchParams.get("subject") ?? "";
    const q = searchParams.get("q") ?? "";

    const requestedPage = Number.parseInt(
      searchParams.get("page") ?? "1",
      10
    );

    const requestedPageSize = Number.parseInt(
      searchParams.get("pageSize") ?? "6",
      10
    );

    const page = Number.isNaN(requestedPage)
      ? 1
      : Math.max(1, requestedPage);

    const pageSize = Number.isNaN(requestedPageSize)
      ? 6
      : Math.min(50, Math.max(1, requestedPageSize));

    const result = await getGroupsPaginated(
      subject,
      q,
      page,
      pageSize
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/groups failed:", error);

    return NextResponse.json(
      {
        error: "SERVER_ERROR",
        message: "Could not load groups.",
      },
      { status: 500 }
    );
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