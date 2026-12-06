import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/membership/current-user";
import { errorResponse, parseGroupId } from "@/lib/membership/http";
import { joinGroup, listMembers } from "@/lib/membership/store";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/groups/{groupId}/members
 * See who is in a group. Requires a signed-in user.
 */
export async function GET(request: Request, context: RouteContext) {
  if (getCurrentUserId(request) === null) {
    return errorResponse("NOT_AUTHENTICATED", "You must be signed in to see group members.", 401);
  }

  const { id: groupId } = await context.params;
  const id = parseGroupId(groupId);
  if (id === null) {
    return errorResponse("INVALID_GROUP_ID", "The group id must be a valid number.", 400);
  }

  const members = await listMembers(id);
  if (!members) {
    return errorResponse("GROUP_NOT_FOUND", "That study group does not exist.", 404);
  }

  return NextResponse.json({ members });
}

/**
 * POST /api/groups/{groupId}/members
 * Join a group as the current user.
 * 201 = newly joined, 200 = already a member (safe to retry), 409 = group is full.
 */
export async function POST(request: Request, context: RouteContext) {
  const userId = getCurrentUserId(request);
  if (userId === null) {
    return errorResponse("NOT_AUTHENTICATED", "You must be signed in to join a group.", 401);
  }

  const { id: groupId } = await context.params;
  const id = parseGroupId(groupId);
  if (id === null) {
    return errorResponse("INVALID_GROUP_ID", "The group id must be a valid number.", 400);
  }

  const result = await joinGroup(id, userId);
  if (!result.ok) return errorResponse(result.code, result.message, result.status);

  return NextResponse.json(
    {
      message: result.created ? "Joined group" : "Already a member",
      group: result.group,
    },
    { status: result.created ? 201 : 200 },
  );
}
