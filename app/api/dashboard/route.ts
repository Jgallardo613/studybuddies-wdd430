export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import sql from "@/lib/db";
import {
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/session";

import type {
  DashboardResponse,
  StudyGroup,
  StudySession,
} from "@/lib/types";

export async function GET() {
  try {


    // Read the authenticated user's session cookie.
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    const userId = verifySessionToken(token);

    if (!userId) {
      return NextResponse.json(
        { error: "You must be logged in to view your dashboard." },
        { status: 401 }
      );
    }

    // Get the study groups this user has joined.
    const groups = (await sql`
      SELECT
        sg.*,
        (
          SELECT COUNT(*)::int
          FROM group_members all_members
          WHERE all_members.group_id = sg.id
        ) AS "memberCount"
      FROM study_groups sg
      INNER JOIN group_members my_members
        ON my_members.group_id = sg.id
      WHERE my_members.user_id = ${userId}
      ORDER BY sg.created_at DESC
    `) as StudyGroup[];

    // Get upcoming sessions for the user's study groups.
    const upcomingSessions = (await sql`
      SELECT
        ss.id,
        ss.group_id,
        ss.title,
        ss.description,
        ss.scheduled_at,
        ss.location,
        ss.created_at,
        ss.scheduled_at AS "startsAt",
        ss.group_id AS "groupId",
        sg.name AS "groupName"
      FROM study_sessions ss
      INNER JOIN study_groups sg
        ON sg.id = ss.group_id
      INNER JOIN group_members gm
        ON gm.group_id = sg.id
      WHERE gm.user_id = ${userId}
        AND ss.scheduled_at >= NOW()
      ORDER BY ss.scheduled_at ASC
    `) as StudySession[];

    const dashboard: DashboardResponse = {
      groups,
      upcomingSessions,
    };

    return NextResponse.json(dashboard);
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { error: "Unable to load your dashboard." },
      { status: 500 }
    );
  }
}

