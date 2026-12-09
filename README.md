Team Members
-Brian Timba
-Jeffrey Gallardo
-Paul Clement
-Buchi Vitalis
-Othieno Malcom.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Database setup and migrations

Set `DATABASE_URL` to your Neon connection string in `.env.local`, then run:

```bash
npm run db:migrate
```

The command creates missing tables from `lib/schema.sql` and applies pending SQL
files from `migrations/`, recording each applied file in `schema_migrations`.
Treat `schema.sql` as the initial schema for new databases: `CREATE TABLE IF NOT
EXISTS` does not update existing tables. For schema changes, add a new,
numbered migration file instead.

The password-column migration only renames `password` to `password_hash`; it
does not hash existing values. Store only one-way password hashes (such as
bcrypt or Argon2), and verify existing data before deploying the rename. This
project does not currently contain authentication code.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Team

- Jeffrey Gallardo
- Brian Timba
- Paul Clement
- Buchi Vitalis
- Othieno Malcom


### Study Group Listing, Search, Pagination & Personal Dashboard

**Contributor:** Paul Clement

**Feature Description:**

Implemented the study group listing and personal dashboard features.

**Key Features:**

- **Study Group Listing:** Displays available study groups on the `/study-groups` page using reusable group cards.
- **Search:** Allows users to search for study groups, with search terms stored in the URL.
- **Pagination:** Provides Previous and Next navigation to browse study groups across multiple pages.
- **Personal Dashboard:** Displays the study groups a user has joined and their upcoming study sessions.
- **Loading States:** Provides loading indicators while data is being retrieved.
- **Empty States:** Displays helpful messages when no study groups or upcoming sessions are available.
- **Error Handling:** Displays error messages and provides retry functionality when requests fail.
- **Responsive Design:** Supports different screen sizes and accessible navigation.

**API Integration:**

The frontend uses:
- `GET /api/groups` – Retrieves study groups, including search and pagination parameters.
- `GET /api/dashboard` – Retrieves the authenticated user's joined groups and upcoming sessions.

**GitHub Pull Request:**

https://github.com/btimba/studybuddies-wdd430/pull/24

**Related Issues:** #7, #11, #17
