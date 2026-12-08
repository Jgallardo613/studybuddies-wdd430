import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import sql from "@/lib/db";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { getGroupForViewer } from "@/lib/membership/store";
import MembershipPanel from "@/components/MembershipPanel";
import type { Resource, StudyGroup, StudySession } from "@/lib/types";

type GroupPageProps = {
  params: Promise<{ id: string }>;
};

async function GroupContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const groupId = Number(id);

  if (!Number.isInteger(groupId) || groupId <= 0) {
    notFound();
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const currentUserId = token ? verifySessionToken(token) : null;

  const groupRows = (await sql`
    SELECT id, name, description, subject, owner_id, created_at
    FROM study_groups
    WHERE id = ${groupId}
    LIMIT 1
  `) as StudyGroup[];

  const group = groupRows[0];

  if (!group) {
    notFound();
  }

  const [groupDetail, sessionRows, resourceRows] = await Promise.all([
    getGroupForViewer(groupId, currentUserId),
    sql`
      SELECT id, group_id, title, description, scheduled_at, location, created_by, created_at
      FROM study_sessions
      WHERE group_id = ${groupId}
      ORDER BY scheduled_at ASC
    ` as unknown as Promise<StudySession[]>,
    sql`
      SELECT id, group_id, title, url, uploaded_by, created_at
      FROM resources
      WHERE group_id = ${groupId}
      ORDER BY created_at DESC
    ` as unknown as Promise<Resource[]>,
  ]);

  return (
    <>
      <Link
        href="/study-groups"
        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        ← Back to all groups
      </Link>

      <header className="space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {group.subject}
        </span>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
          {group.name}
        </h1>
        <p className="text-slate-600 dark:text-slate-300">
          {group.description || "No description provided."}
        </p>
      </header>

      {groupDetail && (
        <>
          <MembershipPanel
            groupId={group.id}
            initialIsMember={groupDetail.isMember}
            initialMemberCount={groupDetail.memberCount}
            maxMembers={groupDetail.maxMembers}
            initialIsFull={groupDetail.isFull}
            isOwner={groupDetail.isOwner}
            userId={currentUserId}
          />

          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Members ({groupDetail.members.length})
            </h2>
            {groupDetail.members.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No members yet. Be the first to join!
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {groupDetail.members.map((member) => (
                  <li
                    key={member.id}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {member.name}
                    {member.id === group.owner_id ? " (Owner)" : ""}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Study Sessions ({sessionRows.length})
        </h2>
        {sessionRows.length === 0 ? (
<div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  There are no current scheduled groups at this time.
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Check back later or{" "}
                  <Link
                    href="/study-groups"
                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    browse all study groups
                  </Link>{" "}
                  to find or create another group.
                </p>
              </div>
              /*
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No current or upcoming group meetings are scheduled at this time.
          </p>
              */
        ) : (
          <ul className="space-y-3">
            {sessionRows.map((session) => (
              <li
                key={session.id}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
              >
                <h3 className="font-medium text-slate-900 dark:text-slate-100">
                  {session.title}
                </h3>
                {session.description && (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {session.description}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>{new Date(session.scheduled_at).toLocaleString()}</span>
                  {session.location && <span>Location: {session.location}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Resources ({resourceRows.length})
        </h2>
        {resourceRows.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No resources shared in this group yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {resourceRows.map((resource) => (
              <li
                key={resource.id}
                className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
              >
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {resource.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function GroupDetailPage({ params }: GroupPageProps) {
  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-12">
      <Suspense
        fallback={
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading study group...
          </p>
        }
      >
        <GroupContent params={params} />
      </Suspense>
    </main>
  );
}
