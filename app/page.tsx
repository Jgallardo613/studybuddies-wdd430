import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
          Student Study Platform
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find Your Study Group with StudyBuddies
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          Connect with classmates in your courses, organize study sessions, and
          stay on top of assignments together.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/study-groups"
            className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            Browse Study Groups
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Log In
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">How It Works</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              1. Search by Subject
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Browse active study groups by course topic or subject to find peers
              studying the same material.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              2. Join a Group
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Open any study group to check details, see members, and join the
              session with one click.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              3. Create Your Own
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Need a group for a specific class? Start a new study group and
              invite classmates to collaborate.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
