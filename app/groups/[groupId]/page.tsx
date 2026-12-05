import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import MembershipPanel from "@/components/MembershipPanel";
import { parseId } from "@/lib/membership/ids";
import { getGroupForViewer, type Person } from "@/lib/membership/store";

/**
 * Group detail page (#13).
 *
 * TEMPORARY: the viewer is chosen with ?as=<userId> (default 1) until login
 * sessions exist. Example: /groups/2?as=1
 */
type PageProps = {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ as?: string }>;
};

const AVATAR_COLORS = [
  "bg-blue-700",
  "bg-emerald-700",
  "bg-violet-700",
  "bg-rose-700",
  "bg-amber-700",
];

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ person }: { person: Person }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
        AVATAR_COLORS[person.id % AVATAR_COLORS.length]
      }`}
    >
      {initials(person.name)}
    </span>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-700">{text}</p>
    </div>
  );
}

function GroupSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading group…</span>
      <div className="h-48 bg-blue-900" />
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-3">
        <div className="h-64 rounded-xl bg-slate-200 lg:col-span-2" />
        <div className="h-64 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function GroupPage({ params, searchParams }: PageProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Suspense fallback={<GroupSkeleton />}>
        <GroupContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function GroupContent({ params, searchParams }: PageProps) {
  const { groupId } = await params;
  const { as } = await searchParams;

  const id = parseId(groupId);
  if (id === null) notFound();
  const userId = parseId(as) ?? 1;

  const group = await getGroupForViewer(id, userId);
  if (!group) notFound();

  return (
    <>
      <header className="border-b-4 border-amber-400 bg-blue-900 text-white">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <Link
            href="/"
            className="text-sm font-medium text-blue-100 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ← Back to home
          </Link>
          <p className="mt-6 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold ring-1 ring-white/40">
            {group.subject}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{group.name}</h1>
          <p className="mt-3 text-blue-100">
            {group.memberCount} of {group.maxMembers} members · Led by{" "}
            <span className="font-semibold text-white">{group.owner.name}</span>
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="about-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 id="about-heading" className="text-lg font-bold">
              About this group
            </h2>
            <p className="mt-2 leading-relaxed text-slate-800">{group.description}</p>
          </section>

          <section aria-labelledby="sessions-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 id="sessions-heading" className="mb-3 text-lg font-bold">
              Upcoming sessions
            </h2>
            <EmptyState
              title="No sessions scheduled yet"
              text="Study sessions will appear here once a member schedules one."
            />
          </section>

          <section aria-labelledby="resources-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 id="resources-heading" className="mb-3 text-lg font-bold">
              Shared resources
            </h2>
            <EmptyState
              title="No resources shared yet"
              text="Notes and links shared with the group will appear here."
            />
          </section>
        </div>

        <aside className="space-y-6">
          <MembershipPanel
            groupId={group.id}
            initialIsMember={group.isMember}
            initialMemberCount={group.memberCount}
            maxMembers={group.maxMembers}
            initialIsFull={group.isFull}
            isOwner={group.isOwner}
            userId={userId}
          />

          <section aria-labelledby="members-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 id="members-heading" className="text-lg font-bold">
              Members
            </h2>
            <ul className="mt-4 space-y-3">
              {group.members.map((person) => (
                <li key={person.id} className="flex items-center gap-3">
                  <Avatar person={person} />
                  <span className="font-medium text-slate-900">{person.name}</span>
                  {person.id === group.owner.id && (
                    <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-950">
                      Owner
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>
    </>
  );
}
