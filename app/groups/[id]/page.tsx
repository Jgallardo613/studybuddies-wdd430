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
    return (<section className="space-y-4"><Link href="/study-groups" className="text-sm font-medium text-indigo-600 hover:underline">← Back to all groups</Link><h1 className="text-2xl font-semibold">No groups created at this time</h1><p className="text-slate-600">There is no group here yet. Check back soon.</p></section>);
  }

  const [groupDetail, sessionRows, resourceRows] = await Promise.all([
    getGroupForViewer(groupId, currentUserId),
    sql`
      SELECT id, group_id, title, description, scheduled_at, location, created_at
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
        className="text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to all groups
      </Link>

      <header className="space-y-3 border-b border-slate-200 pb-6">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          {group.subject}
        </span>
        <h1 className="text-3xl font-bold text-slate-900">
          {group.name}
        </h1>
        <p className="text-slate-600">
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
            <h2 className="text-xl font-semibold text-slate-900">
              Members ({groupDetail.members.length})
            </h2>
            {groupDetail.members.length === 0 ? (
              <p className="text-sm text-slate-500">
                No members yet. Be the first to join!
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {groupDetail.members.map((member) => (
                  <li
                    key={member.id}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700"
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
        <h2 className="text-xl font-semibold text-slate-900">
          Study Sessions ({sessionRows.length})
        </h2>
        {sessionRows.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">
              No upcoming sessions
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Your upcoming group sessions will appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {sessionRows.map((session) => (
              <li
                key={session.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <h3 className="font-medium text-slate-900">
                  {session.title}
                </h3>
                {session.description && (
                  <p className="mt-1 text-sm text-slate-600">
                    {session.description}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>{new Date(session.scheduled_at).toLocaleString()}</span>
                  {session.location && <span>Location: {session.location}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Resources ({resourceRows.length})
        </h2>
        {resourceRows.length === 0 ? (
          <p className="text-sm text-slate-500">
            No resources shared in this group yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {resourceRows.map((resource) => (
              <li
                key={resource.id}
                className="rounded-lg border border-slate-200 p-3"
              >
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-indigo-600 hover:underline"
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
          <p className="text-sm text-slate-500">
            Loading study group...
          </p>
        }
      >
        <GroupContent params={params} />
      </Suspense>
    </main>
  );
}
