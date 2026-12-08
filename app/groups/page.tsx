import Link from "next/link";

export const dynamic = "force-dynamic";

interface StudyGroup {
  id: number;
  name: string;
  subject: string;
  description: string | null;
  owner_id: number;
  created_at: string;
}

async function getGroups(): Promise<StudyGroup[]> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

    const res = await fetch(`${baseUrl}/api/groups?pageSize=50`, {
      cache: "no-store",
    });

    if (!res.ok) return [];
    const data = await res.json();

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.groups)) return data.groups;
    return [];
  } catch {
    return [];
  }
}

export default async function GroupsPage() {
  const groups = await getGroups();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            StudyBuddies Cohorts
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Study Groups
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Find classmates studying the same subjects and jump into a session.
          </p>
        </div>

        <Link
          href="/groups/new"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          + New Study Group
        </Link>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No study groups yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Start the first group for your class so others can join in.
          </p>
          <Link
            href="/groups/new"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create Group
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <article
              key={group.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow"
            >
              <div>
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {group.subject}
                </span>

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {group.name}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {group.description || "Study group ready for new members."}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {group.created_at
                    ? new Date(group.created_at).toLocaleDateString()
                    : "Active group"}
                </span>

                <Link
                  href={`/groups/${group.id}`}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  Open group →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
