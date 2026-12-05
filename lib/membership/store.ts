/**
 * TEMPORARY in-memory membership store (issue #4).
 *
 * Every function is async and returns plain objects on purpose: when the
 * database connection (lib/db.ts) is ready, only the inside of these
 * functions changes. The API routes and pages stay exactly the same.
 *
 * Seed data below is SAMPLE data: numeric group ids, numeric user ids, one
 * owner per group, and a unique (group, user) membership, like the schema.
 */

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

export type LeaveResult = { ok: true; group: GroupSummary } | StoreFailure;

interface GroupRecord {
  id: number;
  name: string;
  subject: string;
  description: string;
  ownerId: number;
  /** Capacity. TODO: needs a max_members column in the database schema. */
  maxMembers: number;
  memberIds: Set<number>;
}

const SAMPLE_USERS: Record<number, string> = {
  1: "Alex Rivera",
  2: "Priya Patel",
  3: "Sam Okoye",
};

function seed(): Map<number, GroupRecord> {
  const groups: GroupRecord[] = [
    {
      id: 1,
      name: "Advanced TypeScript & React",
      subject: "Computer Science",
      description:
        "Weekly deep dives into TypeScript generics, React patterns, and Next.js projects. All experience levels are welcome.",
      ownerId: 1,
      maxMembers: 10,
      memberIds: new Set([1, 3]),
    },
    {
      id: 2,
      name: "Calculus III Study Circle",
      subject: "Mathematics",
      description:
        "We work through multivariable calculus problem sets together and prepare for exams. Bring your questions.",
      ownerId: 2,
      maxMembers: 8,
      memberIds: new Set([2]),
    },
    {
      id: 3,
      name: "Organic Chemistry Review",
      subject: "Chemistry",
      description:
        "Mechanisms, reactions, and practice exams. We quiz each other before every test.",
      ownerId: 3,
      maxMembers: 2, // already full on purpose, so the full-group case can be demoed
      memberIds: new Set([3, 2]),
    },
  ];
  return new Map(groups.map((g) => [g.id, g]));
}

// Keep the data across hot reloads in development.
const globalForStore = globalThis as unknown as {
  __membershipGroups?: Map<number, GroupRecord>;
};
const groups = (globalForStore.__membershipGroups ??= seed());

function personFor(id: number): Person {
  return { id, name: SAMPLE_USERS[id] ?? `Student ${id}` };
}

function summarize(group: GroupRecord, userId: number): GroupSummary {
  return {
    id: group.id,
    name: group.name,
    memberCount: group.memberIds.size,
    maxMembers: group.maxMembers,
    isFull: group.memberIds.size >= group.maxMembers,
    isMember: group.memberIds.has(userId),
    isOwner: group.ownerId === userId,
  };
}

const notFound: StoreFailure = {
  ok: false,
  code: "GROUP_NOT_FOUND",
  message: "That study group does not exist.",
  status: 404,
};

/** Join a group. Joining twice is harmless (created = false). */
export async function joinGroup(groupId: number, userId: number): Promise<JoinResult> {
  const group = groups.get(groupId);
  if (!group) return notFound;

  const created = !group.memberIds.has(userId);

  // Existing members can always "join again" safely; newcomers need a free seat.
  if (created && group.memberIds.size >= group.maxMembers) {
    return {
      ok: false,
      code: "GROUP_FULL",
      message: "This group is full and is not accepting new members.",
      status: 409,
    };
  }

  group.memberIds.add(userId);
  return { ok: true, created, group: summarize(group, userId) };
}

/** Leave a group. The owner must transfer ownership or delete the group instead. */
export async function leaveGroup(groupId: number, userId: number): Promise<LeaveResult> {
  const group = groups.get(groupId);
  if (!group) return notFound;

  if (group.ownerId === userId) {
    return {
      ok: false,
      code: "OWNER_CANNOT_LEAVE",
      message: "Owners cannot leave their own group. Transfer ownership or delete the group first.",
      status: 400,
    };
  }
  if (!group.memberIds.has(userId)) {
    return {
      ok: false,
      code: "NOT_A_MEMBER",
      message: "You are not a member of this group.",
      status: 400,
    };
  }

  group.memberIds.delete(userId);
  return { ok: true, group: summarize(group, userId) };
}

/** Read one group as a given user sees it (used by the group detail page). */
export async function getGroupForViewer(
  groupId: number,
  userId: number,
): Promise<GroupDetail | null> {
  const group = groups.get(groupId);
  if (!group) return null;

  return {
    ...summarize(group, userId),
    subject: group.subject,
    description: group.description,
    owner: personFor(group.ownerId),
    members: [...group.memberIds].map(personFor),
  };
}

/** Who is in a group (null if the group does not exist). */
export async function listMembers(groupId: number): Promise<Person[] | null> {
  const group = groups.get(groupId);
  return group ? [...group.memberIds].map(personFor) : null;
}
