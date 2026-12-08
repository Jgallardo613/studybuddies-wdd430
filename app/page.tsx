import Link from "next/link";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 shadow-sm sm:px-10 sm:py-16">
        <div className="max-w-3xl">
          <p className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
            Student Study Platform
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Find Your Study Group with{" "}
            <span className="text-blue-600">StudyBuddies</span>
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Connect with fellow students, join focused study groups by subject,
            and collaborate to stay consistent and succeed in your classes.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/study-groups"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              Browse Study Groups
            </Link>

            <Link
              href="/dashboard"
              className="rounded-lg border border-blue-200 bg-blue-50 px-5 py-2.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
            >
              Go to Dashboard
            </Link>

            <Link
              href="/signup"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Create Account
            </Link>

            <Link
              href="/login"
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              Log In
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-base font-bold text-blue-600">
            1
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Search by Subject
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Explore public study groups by course, subject, or topic to find the
            right academic fit for your schedule.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-base font-bold text-blue-600">
            2
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Join a Group
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Become a member in one click, collaborate with classmates, and stay
            accountable through exams and projects.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-base font-bold text-blue-600">
            3
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Create Your Own
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Start a public or private study group for your class and invite
            peers to study together.
          </p>
        </div>
      </section>
    </div>
  );
}
