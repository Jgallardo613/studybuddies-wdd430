import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL?.trim()
  .replace(/^(['"])(.*)\1$/, "$2")
  .trim();

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set in environment variables");
}

if (!/^postgres(?:ql)?:\/\//i.test(databaseUrl)) {
  throw new Error("DATABASE_URL must start with postgres:// or postgresql://");
}

let parsedDatabaseUrl: URL;
try {
  parsedDatabaseUrl = new URL(databaseUrl);
} catch {
  throw new Error("DATABASE_URL must be a valid PostgreSQL connection string");
}

if (
  !["postgres:", "postgresql:"].includes(parsedDatabaseUrl.protocol) ||
  !parsedDatabaseUrl.hostname
) {
  throw new Error("DATABASE_URL must be a valid PostgreSQL connection string");
}

const sql = neon(databaseUrl);

export default sql;
