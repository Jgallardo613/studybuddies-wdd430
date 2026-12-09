# StudyBuddies

StudyBuddies helps college students find and join study groups for the subjects they are learning. Students can search groups by name or subject, open a group to see its members, study sessions and shared resources, and join or leave a group.

**Live app:** https://studybuddies-wdd430.vercel.app

## Team

- Jeffrey Gallardo
- Brian Timba
- Paul Clement
- Buchi Vitalis
- Malcom Othieno

## Tech stack

- Next.js (App Router) and React, written in TypeScript
- Tailwind CSS and custom global styles
- Neon PostgreSQL, accessed with the `sql` helper in `lib/db.ts`
- bcryptjs for password hashing
- Vitest for tests, deployed on Vercel

## Using the app

No demo login is needed. Open the live app, click Login, then Sign up and create your own account.

- Authentication is a custom signed-cookie session (`lib/session.ts`). It does not use Auth.js or Clerk.
- Passwords are hashed with bcrypt, and the session cookie is named `sb_session`.

To try the key features:

1. Open Study Groups and search by name or subject.
2. Click Open group on a group to see its members, study sessions and resources.
3. While logged in, join and leave a group.

## Setup

1. Install dependencies: `npm install`
2. Create `.env.local` with:
   - `DATABASE_URL` (your Neon connection string)
   - `SESSION_SECRET` (a random string of at least 32 characters)
3. Create the tables: `npm run db:migrate`
4. Start the dev server: `npm run dev`
5. Open http://localhost:3000

The migrate command creates missing tables from `lib/schema.sql` and applies the numbered SQL files in `migrations/`. `CREATE TABLE IF NOT EXISTS` does not change existing tables, so schema changes need a new numbered migration file.

Run the tests with `npx vitest`.

## Deploying

The app is deployed on Vercel. Import the GitHub repository in Vercel, add `DATABASE_URL` and `SESSION_SECRET` as environment variables, and deploy.

## API notes

| Method and path | What it does |
| --- | --- |
| `GET /api/groups` | List study groups. Supports `q`, `subject`, `page` and `pageSize` query parameters. |
| `POST /api/groups` | Create a study group. Requires `name` and `subject`. The owner comes from the session cookie. |
| `GET /api/groups/[id]` | Get one study group. |
| `GET /api/groups/[id]/members` | List the members of a group. |
| `POST /api/groups/[id]/members` | Join a group (requires login). |
| `DELETE /api/groups/[id]/members/me` | Leave a group (requires login). The owner cannot leave. |
| `POST /api/auth/signup` | Create an account. Passwords must be at least 8 characters. |
| `POST /api/auth/login` | Log in and set the session cookie. |
| `GET /api/dashboard` | The logged-in user's joined groups and upcoming sessions. |

Errors from the membership routes are returned as `{ "error": { "message": "..." } }`.

## Known issues and opportunities

- The Study Groups list cards show "0 members" and a Join Group button on reload, even when you are already a member. The group detail page shows the correct counts.
- The group detail page can show a Leave Group button even when the top bar still says Login.
- Authentication is a hand-rolled session. Moving to Auth.js v5 is the planned improvement.
- Lighthouse and color contrast should be re-checked after each design change.

## Contributions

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
