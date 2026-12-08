import sql from "@/lib/db";

const DEFAULT_MAX_MEMBERS = 20;

export interface GroupSummary {
  id: number;
  name: string;
  memberCount: number;
  maxMembers: number;
  isFull: boolean;
  isMember: boolean;
  isOwner: boolean;
}

export interface Person {
  id: number;
  name: string;
}

/** Everything the group detail page needs. */
export interface GroupDetail extends GroupSummary {
  subject: string;
  description: string;
  owner: Person;
  members: Person[];
}

export type StoreFailure = {
  ok: false;
  code: "GROUP_NOT_FOUND" | "GROUP_FULL" | "OWNER_CANNOT_LEAVE" | "NOT_A_MEMBER";
  message: string;
  status: number;
};

export type JoinResult =
  | { ok: true; created: boolean; group: GroupSummary }
  | StoreFailure;

export type LeaveResult =
  | { ok: true; group: GroupSummary }
  | StoreFailure;

const notFound: StoreFailure = {
  ok: false,
  code: "GROUP_NOT_FOUND",
  message: "Study group not found.",
  status: 404,
};

type GroupRow = {
  id: number;
  name: string;
  subject: string;
  description: string;
  owner_id: number;
};

async function getGroupRow(groupId: number): Promise<GroupRow | null> {
  const rows = (await sql`
    SELECT id, name, subject, description, owner_id
    FROM study_groups
    WHERE id = ${groupId}
    LIMIT 1
  `) as GroupRow[];
  return rows[0] ?? null;
}

async function summarize(group: GroupRow, userId: number | null): Promise<GroupSummary> {
  const countRows = (await sql`
    SELECT COUNT(*)::int AS count
    FROM group_members
    WHERE group_id = ${group.id}
  `) as { count: number }[];
  const memberCount = Number(countRows[0]?.count ?? 0);

  let isMember = false;
  if (userId !== null) {
    const memberRows = (await sql`
      SELECT 1
      FROM group_members
      WHERE group_id = ${group.id} AND user_id = ${userId}
      LIMIT 1
    `) as Record<string, unknown>[];
    isMember = memberRows.length > 0;
  }

  return {
    id: group.id,
    name: group.name,
    memberCount,
    maxMembers: DEFAULT_MAX_MEMBERS,
    isFull: memberCount >= DEFAULT_MAX_MEMBERS,
    isMember,
    isOwner: userId !== null && group.owner_id === userId,
  };
}

/** Join a group. Idempotent: calling twice does not fail or double-count. */
export async function joinGroup(
  groupId: number,
  userId: number,
): Promise<JoinResult> {
  const group = await getGroupRow(groupId);
  if (!group) return notFound;

  const existing = (await sql`
    SELECT 1
    FROM group_members
    WHERE group_id = ${groupId} AND user_id = ${userId}
    LIMIT 1
  `) as Record<string, unknown>[];

  const created = existing.length === 0;

  if (created) {
    const countRows = (await sql`
      SELECT COUNT(*)::int AS count
      FROM group_members
      WHERE group_id = ${groupId}
    `) as { count: number }[];
    const memberCount = Number(countRows[0]?.count ?? 0);

    if (memberCount >= DEFAULT_MAX_MEMBERS) {
      return {
        ok: false,
        code: "GROUP_FULL",
        message: "This group is full and is not accepting new members.",
        status: 409,
      };
    }

    await sql`
      INSERT INTO group_members (group_id, user_id)
      VALUES (${groupId}, ${userId})
      ON CONFLICT (group_id, user_id) DO NOTHING
    `;
  }

  return { ok: true, created, group: await summarize(group, userId) };
}

/** Leave a group. The owner must transfer ownership or delete the group instead. */
export async function leaveGroup(
  groupId: number,
  userId: number,
): Promise<LeaveResult> {
  const group = await getGroupRow(groupId);
  if (!group) return notFound;

  if (group.owner_id === userId) {
    return {
      ok: false,
      code: "OWNER_CANNOT_LEAVE",
      message: "Owners cannot leave their own group. Transfer ownership or delete the group first.",
      status: 400,
    };
  }

  const deleted = (await sql`
    DELETE FROM group_members
    WHERE group_id = ${groupId} AND user_id = ${userId}
    RETURNING id
  `) as { id: number }[];

  if (deleted.length === 0) {
    return {
      ok: false,
      code: "NOT_A_MEMBER",
      message: "You are not a member of this group.",
      status: 400,
    };
  }

  return { ok: true, group: await summarize(group, userId) };
}

/** Who is in a group (null if the group does not exist). */
export async function listMembers(groupId: number): Promise<Person[] | null> {
  const group = await getGroupRow(groupId);
  if (!group) return null;

  const rows = (await sql`
    SELECT u.id, u.name
    FROM group_members gm
    JOIN users u ON u.id = gm.user_id
    WHERE gm.group_id = ${groupId}
    ORDER BY gm.joined_at ASC
  `) as unknown as Promise<Person[]>;

  return rows;
}

/** Read one group as a given user sees it (used by the group detail page). */
export async function getGroupForViewer(
  groupId: number,
  userId: number | null,
): Promise<GroupDetail | null> {
  const group = await getGroupRow(groupId);
  if (!group) return null;

  const [summary, ownerRows, members] = await Promise.all([
    summarize(group, userId),
    sql`
      SELECT id, name
      FROM users
      WHERE id = ${group.owner_id}
      LIMIT 1
    ` as unknown as Promise<Person[]>,
    listMembers(groupId),
  ]);

  const owner: Person = ownerRows[0] ?? {
    id: group.owner_id,
    name: `User #${group.owner_id}`,
  };

  return {
    ...summary,
    subject: group.subject ?? "",
    description: group.description ?? "",
    owner,
    members: members ?? [],
  };
}
