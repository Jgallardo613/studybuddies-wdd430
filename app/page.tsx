import { Suspense } from "react";

import GroupCard from "@/components/GroupCard";
import Pagination from "@/components/Pagination";
import { getGroups } from "@/lib/api";
import GroupSearchWrapper from "./GroupSearchWrapper";

interface StudyGroupsPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

async function StudyGroupsContent({
  search,
  page,
}: {
  search: string;
  page: number;
}) {
  let groups = [];
  let totalPages = 1;
  let error = "";

  try {
    const result = await getGroups(search, page);
    groups = result.groups;
    totalPages = Math.max(1, result.pagination.totalPages);
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Unable to load study groups.";
  }

  return (
    <>
      {error && (
        <div className="error-message" role="alert">
          <p>{error}</p>
        </div>
      )}

      {!error && groups.length === 0 && (
        <section className="empty-state">
          <h2>No study groups found</h2>
          <p>
            {search
              ? "Try a different group name or subject."
              : "There are no study groups to display yet. Check back soon."}
          </p>
        </section>
      )}

      {!error && groups.length > 0 && (
        <>
          <section
            className="group-grid"
            aria-label="Available study groups"
          >
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </section>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            search={search}
          />
        </>
      )}
    </>
  );
}

export default async function StudyGroupsPage({
  searchParams,
}: StudyGroupsPageProps) {
  const resolved = await searchParams;

  const search = resolved.q ?? "";
  const requestedPage = Number(resolved.page ?? "1");
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  return (
    <main className="page-container">
      <section className="page-heading">
        <div>
          <p className="eyebrow">DISCOVER YOUR COMMUNITY</p>
          <h1>Study groups</h1>
          <p>
            Find students who are learning the same subjects and working
            toward similar goals.
          </p>
        </div>
      </section>

      <GroupSearchWrapper initialSearch={search} />

      <Suspense
        fallback={
          <p className="status-message" role="status">
            Loading study groups...
          </p>
        }
      >
        <StudyGroupsContent search={search} page={page} />
      </Suspense>
    </main>
  );
}
