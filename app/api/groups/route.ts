import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import sql from "@/lib/db";
import type { StudyGroup } from "@/lib/types";
import { getGroupsPaginated } from "@/lib/groups";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = (searchParams.get("subject") ?? "").trim();
    const q = (searchParams.get("q") ?? "").trim();

    const pageRaw = Number(searchParams.get("page") ?? "1");
    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

    const pageSizeRaw = Number(searchParams.get("pageSize") ?? "6");
    const pageSize =
      Number.isFinite(pageSizeRaw) && pageSizeRaw > 0
        ? Math.min(24, Math.floor(pageSizeRaw))
        : 6;

    const result = await getGroupsPaginated(subject, q, page, pageSize);

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/groups failed:", error);
    return NextResponse.json(
      {
        error: "SERVER_ERROR",
        message: "Could not load study groups.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { name, description, subject, owner_id } = body as {
      name?: unknown;
      description?: unknown;
      subject?: unknown;
      owner_id?: unknown;
    };

    if (typeof name !== "string" || !name.trim())
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    if (typeof subject !== "string" || !subject.trim())
      return NextResponse.json({ error: "subject is required" }, { status: 400 });

    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    const session = token ? verifySessionToken(token) : null;
    const currentUserId = session?.userId ?? null;

    const resolvedOwnerId =
      currentUserId ??
      (typeof owner_id === "number" && Number.isInteger(owner_id) && owner_id > 0
        ? owner_id
        : null);

    if (resolvedOwnerId === null)
      return NextResponse.json(
        { error: "owner_id must be a number or user must be logged in" },
        { status: 400 }
      );

    const result = (await sql`
      INSERT INTO study_groups (name, description, subject, owner_id)
      VALUES (${name.trim()}, ${typeof description === "string" ? description.trim() : ""}, ${subject.trim()}, ${resolvedOwnerId})
      RETURNING *
    `) as StudyGroup[];

    await sql`
      INSERT INTO group_members (group_id, user_id)
      VALUES (${result[0].id}, ${resolvedOwnerId})
      ON CONFLICT (group_id, user_id) DO NOTHING
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/groups failed:", error);
    return NextResponse.json(
      {
        error: "SERVER_ERROR",
        message: "Could not create group.",
      },
      { status: 500 }
    );
  }
}
