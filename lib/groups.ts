import sql from "./db";
import type { StudyGroupWithOwner } from "./types";

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function getGroups(
  subject: string = "",
  q: string = ""
): Promise<StudyGroupWithOwner[]> {
  const search = `%${escapeLike(q)}%`;
  const rows = await sql`
    SELECT g.*, u.name AS owner_name
    FROM study_groups g
    JOIN users u ON u.id = g.owner_id
    WHERE (${subject} = '' OR g.subject = ${subject})
    AND (${q} = '' OR g.name ILIKE ${search} OR g.description ILIKE ${search})
    ORDER BY g.created_at DESC
  `;
  return rows as StudyGroupWithOwner[];
}

export async function getSubjects(): Promise<string[]> {
  const rows = await sql`SELECT DISTINCT subject FROM study_groups ORDER BY subject`;
  return rows.map((r) => r.subject as string);
}


export async function getGroupsPaginated(
  subject: string = "",
  q: string = "",
  page: number = 1,
  pageSize: number = 6
) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(50, Math.max(1, pageSize));
  const offset = (safePage - 1) * safePageSize;
  const search = `%${escapeLike(q)}%`;

  const [rows, countRows] = await Promise.all([
    sql`
      SELECT g.*, u.name AS owner_name
      FROM study_groups g
      JOIN users u ON u.id = g.owner_id
      WHERE (${subject} = '' OR g.subject = ${subject})
        AND (
          ${q} = ''
          OR g.name ILIKE ${search}
          OR g.description ILIKE ${search}
        )
      ORDER BY g.created_at DESC
      LIMIT ${safePageSize}
      OFFSET ${offset}
    `,
    sql`
      SELECT COUNT(*)::int AS total
      FROM study_groups g
      WHERE (${subject} = '' OR g.subject = ${subject})
        AND (
          ${q} = ''
          OR g.name ILIKE ${search}
          OR g.description ILIKE ${search}
        )
    `,
  ]);

  const totalItems = Number(countRows[0]?.total ?? 0);

  return {
    groups: rows as StudyGroupWithOwner[],
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages: Math.ceil(totalItems / safePageSize),
    },
  };
}