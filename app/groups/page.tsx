"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type StudyGroup = {
  id: number | string;
  name: string;
  subject: string;
  description?: string | null;
  created_at?: string | null;
};

export default function GroupsPage() {
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchGroups() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("/api/groups?pageSize=50", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Could not load study groups.");
        }

        const data = await res.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.groups)
          ? data.groups
          : [];

        if (active) {
          setGroups(list);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchGroups();

    return () => {
      active = false;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const visibleGroups = groups.filter((group) => {
    const nameMatch = (group.name || "").toLowerCase().includes(query);
    const subjectMatch = (group.subject || "").toLowerCase().includes(query);
    return !query || nameMatch || subjectMatch;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            StudyBuddies
          </span>
          <h1 className="text-3xl font-bold text-slate-900">Study Groups</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse study groups by subject or start a new one for your class.
          </p>
        </div>

        <Link
          href="/groups/new"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create Group
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by group name or subject..."
          className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {loading && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
          Loading study groups...
        </p>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && visibleGroups.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No study groups found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {query
              ? "No groups matched your search. Try another keyword or create a group."
              : "Be the first to create a study group for your course."}
          </p>
          <Link
            href="/groups/new"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create Group
          </Link>
        </div>
      )}

      {!loading && !error && visibleGroups.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGroups.map((group) => (
            <div
              key={group.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                  {group.subject}
                </span>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {group.name}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {group.description || "Study group open for students."}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {group.created_at
                    ? new Date(group.created_at).toLocaleDateString()
                    : "Active"}
                </span>
                <Link
                  href={`/groups/${group.id}`}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Open group →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
