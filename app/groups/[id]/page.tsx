import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import sql from "@/lib/db";
import type { Resource, StudyGroup, StudySession } from "@/lib/types";

type GroupPageProps = {
  params: Promise<{ id: string }>;
};

async function GroupContent({ params }: GroupPageProps) {
  await connection();
  const { id } = await params;
  const groupId = Number(id);

  if (!Number.isInteger(groupId) || groupId <= 0) {
    notFound();
  }

  const groupRows = (await sql`
    SELECT * FROM study_groups WHERE id = ${groupId}
  `) as StudyGroup[];
  const group = groupRows[0];

  if (!group) {
    notFound();
  }

  const [rawSessionRows, rawResourceRows] = await Promise.all([
    sql`
      SELECT * FROM study_sessions
      WHERE group_id = ${groupId}
      ORDER BY scheduled_at ASC
    `,
    sql`
      SELECT * FROM resources
      WHERE group_id = ${groupId}
      ORDER BY created_at DESC
    `,
  ]);

  const sessionRows = rawSessionRows as StudySession[];
  const resourceRows = rawResourceRows as Resource[];

  return (
    <>
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {group.subject}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {group.name}
        </h1>
        {group.description && (
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            {group.description}
          </p>
        )}
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Study Sessions ({sessionRows.length})
        </h2>
        {sessionRows.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No study sessions scheduled yet.
          </p>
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
