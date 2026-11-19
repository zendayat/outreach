import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import {
  mockAdminProfiles,
  mockNewReverts,
  mockQuestions,
  mockPosts,
  mockPendingApprovals,
  mockVolunteers,
} from "@/lib/admin/mock-data";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();

  // Fix: Verify the authenticated user on the server.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fix: Read the user's authoritative role from their profile.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, email, role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    redirect("/");
  }
  // Fix: No access to dashboard for blocked accounts
  if (profile.account_status !== "active") {
    redirect("/login");
  }

  // Only approved administrators and active superadmins
  // may access the dashboard.
  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (
    adminAccessError ||
    hasAdminAccess !== true ||
    (profile.role !== "admin" && profile.role !== "superadmin")
  ) {
    redirect("/");
  }

  const isSuperadmin = profile.role === "superadmin";

  // Fix: Keep mock selection behind the existing server-side auth and role checks.
  const mockMode = isAdminMockMode();

  const [
    usersResult,
    pendingStudentsResult,
    revertsResult,
    questionsResult,
    volunteersResult,
    postsResult,
    adminApplicationsResult,
  ] = mockMode
    ? [
        { count: mockAdminProfiles.length, error: null },
        { count: mockPendingApprovals.length, error: null },
        { count: mockNewReverts.length, error: null },
        { count: mockQuestions.length, error: null },
        { count: mockVolunteers.length, error: null },
        { count: mockPosts.length, error: null },
        { count: 0, error: null },
      ]
    : await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "student")
          .eq("student_status", "pending"),
        supabase
          .from("new_reverts")
          .select("id", { count: "exact", head: true }),
        supabase.from("questions").select("id", { count: "exact", head: true }),
        supabase
          .from("volunteers")
          .select("id", { count: "exact", head: true }),
        supabase.from("posts").select("id", { count: "exact", head: true }),
        supabase
          .from("admin_applications")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
      ]);

  const stats = [
    {
      number: "01",
      title: "Users",
      count: usersResult.count,
      description: "Registered profiles across the centre.",
      detail: "All user accounts",
    },
    {
      number: "02",
      title: "New Reverts",
      count: revertsResult.count,
      description: "Outreach registrations recorded in the system.",
      detail: "All registrations",
    },
    {
      number: "03",
      title: "Questions",
      count: questionsResult.count,
      description: "Questions submitted through the website.",
      detail: "All enquiries",
    },
    {
      number: "04",
      title: "Blog & Content",
      count: postsResult.count,
      description: "Articles stored in the publishing system.",
      detail: "All posts",
    },
    {
      number: "05",
      title: "Pending Approvals",
      count: pendingStudentsResult.count,
      description: "Student accounts awaiting approval.",
      detail: "Requires review",
    },
    {
      number: "06",
      title: "Volunteers",
      count: volunteersResult.count,
      description: "Volunteer applications received by the centre.",
      detail: "All applications",
    },
    {
      number: "07",
      title: "Administrator Applications",
      count: adminApplicationsResult.count,
      description: "Administrator applications awaiting review.",
      detail: "Requires review",
    },
  ];

  const hasCountError = [
    usersResult,
    pendingStudentsResult,
    revertsResult,
    questionsResult,
    volunteersResult,
    postsResult,
    adminApplicationsResult,
  ].some((result) => result.error);

  return (
    <main className="min-h-screen bg-[#07172e] px-5 py-12 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-10 border-b border-white/10 pb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-400">
            Islamic Information Centre Kenya
          </p>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Admin Dashboard
              </h1>

              <p className="mt-3 text-sm text-slate-400">
                Welcome back, {profile.full_name || profile.email || "Admin"}.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {isSuperadmin ? "Superadmin" : "Administrator"}
            </span>
          </div>
        </header>

        <section aria-labelledby="overview-heading">
          <div className="mb-6">
            <h2 id="overview-heading" className="text-xl font-semibold">
              Overview
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Manage the centre&apos;s users, outreach enquiries, and content.
            </p>
          </div>

          {hasCountError && (
            <p
              role="status"
              className="mb-5 rounded-xl border border-orange-400/20 bg-orange-400/10 px-4 py-3 text-sm text-orange-200"
            >
              Some counts could not be loaded. Check your Supabase table
              permissions and RLS policies.
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((item) => {
              const card = (
                <article
                  key={item.number}
                  className="group rounded-2xl border border-white/10 bg-white/[0.035] p-6 transition duration-200 hover:border-cyan-400/40 hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-sm font-semibold tracking-widest text-orange-400">
                      {item.number}
                    </span>

                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                      {item.detail}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-white">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>

                  <p
                    className="mt-5 text-3xl font-semibold tracking-tight text-cyan-300"
                    aria-label={`${item.count ?? "Unavailable"} ${item.title}`}
                  >
                    {item.count ?? "—"}
                  </p>

                  <div className="mt-6 h-px w-full bg-gradient-to-r from-cyan-400/50 to-transparent transition group-hover:from-orange-400/70" />
                </article>
              );

              const destination =
                item.title === "Users"
                  ? "/admin/users"
                  : item.title === "New Reverts"
                    ? "/admin/reverts"
                    : item.title === "Questions"
                      ? "/admin/questions"
                      : item.title === "Administrator Applications"
                        ? "/admin/applications"
                        : item.title === "Volunteers"
                          ? "/admin/volunteers"
                          : null;

              return destination ? (
                <Link
                  key={item.number}
                  href={destination}
                  className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07172e]"
                  aria-label={
                    item.title === "Users"
                      ? "View and manage users"
                      : item.title === "New Reverts"
                        ? "View new revert registrations"
                        : item.title === "Volunteers"
                          ? "View volunteer applications"
                          : item.title === "Questions"
                            ? "Review questions and enquiries"
                            : "Review administrator applications"
                  }
                >
                  {card}
                </Link>
              ) : (
                card
              );
            })}
          </div>
        </section>

        <footer className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          IICK Administration · Access restricted to authorised administrators.
        </footer>
      </div>
    </main>
  );
}
