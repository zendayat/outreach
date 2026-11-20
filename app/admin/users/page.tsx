import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import { mockAdminProfiles } from "@/lib/admin/mock-data";
import UserAccountControls from "./UserAccountControls";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  role?: string;
  status?: string;
}>;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();

  // Fix: Verify the authenticated user on the server.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fix: Read the user's authoritative role.
  const { data: adminProfile, error: adminError } = await supabase
    .from("profiles")
    .select("full_name, email, role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (
    adminError ||
    !adminProfile ||
    adminProfile.account_status !== "active" ||
    (adminProfile.role !== "admin" && adminProfile.role !== "superadmin")
  ) {
    redirect("/");
  }

  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    redirect("/");
  }

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const selectedRole = params.role ?? "all";
  const selectedStatus = params.status ?? "all";

  // Fix: Mock records are available only when the server-side development
  // switch is enabled. Authentication and the real role check above always run.
  const mockMode = isAdminMockMode();

  type UserRow = {
    id: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    role: string | null;
    is_revert: boolean;
    student_status: string | null;
    account_status?: string | null;
    created_at: string | null;
  };

  let users: UserRow[] | null = null;
  let usersError: { message: string } | null = null;
  const adminApplicationsByUserId = new Map<string, string>();

  if (mockMode) {
    const normalizedQuery = query.toLocaleLowerCase();

    users = mockAdminProfiles
      .filter((profile) => {
        const searchable = [
          profile.full_name,
          profile.email,
          profile.phone,
          profile.location,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();

        const matchesQuery =
          !normalizedQuery || searchable.includes(normalizedQuery);
        const matchesRole =
          !["admin", "superadmin", "student"].includes(selectedRole) ||
          profile.role === selectedRole;
        const matchesStatus =
          selectedStatus !== "pending" && selectedStatus !== "approved"
            ? true
            : profile.student_status === selectedStatus;

        return matchesQuery && matchesRole && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 100);
  } else {
    // Fix: Production and normal development use the existing Supabase query.
    let usersQuery = supabase
      .from("profiles")
      .select(
        "id, full_name, email, phone, location, role, is_revert, student_status, account_status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (query) {
      const safeQuery = query.replace(/[,%()]/g, " ").trim();

      if (safeQuery) {
        usersQuery = usersQuery.or(
          `full_name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%,phone.ilike.%${safeQuery}%,location.ilike.%${safeQuery}%`,
        );
      }
    }

    if (["admin", "superadmin", "student"].includes(selectedRole)) {
      usersQuery = usersQuery.eq("role", selectedRole);
    }

    if (selectedStatus === "pending") {
      usersQuery = usersQuery.eq("student_status", "pending");
    } else if (selectedStatus === "approved") {
      usersQuery = usersQuery.eq("student_status", "approved");
    }

    const result = await usersQuery;
    users = result.data;
    usersError = result.error;

    // Read the actual administrator application status for displayed users.
    // The profile role alone cannot distinguish pending approval.
    if (!usersError && users && users.length > 0) {
      const { data: applications, error: applicationsError } = await supabase
        .from("admin_applications")
        .select("user_id, status")
        .in(
          "user_id",
          users.map((profile) => profile.id),
        );

      if (applicationsError) {
        // Fail closed rather than treating an admin applicant as a student.
        usersError = applicationsError;
      } else {
        for (const application of applications ?? []) {
          adminApplicationsByUserId.set(
            application.user_id,
            application.status,
          );
        }
      }
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#0b203d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10";

  return (
    <main className="min-h-screen bg-[#07172e] px-5 py-10 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-8 border-b border-white/10 pb-7">
          <a
            href="/admin"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
          >
            <span aria-hidden="true">←</span> Back to dashboard
          </a>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-400">
            Islamic Information Centre Kenya
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Users
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Search registered accounts, review account types, and check
                student approval status.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {adminProfile.role === "superadmin"
                ? "Superadmin"
                : "Administrator"}
            </span>
          </div>
        </header>

        <section aria-labelledby="directory-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="directory-heading" className="text-xl font-semibold">
                User directory
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Search by name, email, phone, or location.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {usersError
                ? "Results unavailable"
                : `${users?.length ?? 0} account${users?.length === 1 ? "" : "s"} shown`}
            </span>
          </div>

          <form
            action="/admin/users"
            method="GET"
            className="mb-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6"
          >
            <div className="grid gap-5 md:grid-cols-3">
              <label className="block text-sm font-medium text-slate-300 md:col-span-3">
                Search users
                <input
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder="Enter a name, email, phone, or location..."
                  maxLength={100}
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium text-slate-300">
                Account type
                <select
                  name="role"
                  defaultValue={selectedRole}
                  className={inputClass}
                >
                  <option value="all">All account types</option>
                  <option value="admin">Administrator</option>
                  <option value="superadmin">Superadmin</option>
                  <option value="student">Student</option>
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-300">
                Student status
                <select
                  name="status"
                  defaultValue={selectedStatus}
                  className={inputClass}
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                </select>
              </label>

              <div className="flex items-end gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-200"
                >
                  Search
                </button>

                <a
                  href="/admin/users"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  Reset
                </a>
              </div>
            </div>
          </form>

          {usersError ? (
            <div
              role="alert"
              className="rounded-2xl border border-orange-400/20 bg-orange-400/10 p-5 text-sm leading-6 text-orange-200"
            >
              We could not load the user directory. Check the Supabase
              permissions and RLS policies, then refresh the page.
            </div>
          ) : users && users.length > 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/2.5">
              <div className="divide-y divide-white/[0.08]">
                {users.map((profile) => (
                  <article
                    key={profile.id}
                    className="p-5 transition hover:bg-white/[0.025] sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="break-words text-base font-semibold text-white">
                            {profile.full_name || "Unnamed user"}
                          </h3>

                          {profile.is_revert && (
                            <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1 text-xs font-medium text-orange-300">
                              Revert
                            </span>
                          )}
                        </div>

                        <p className="mt-2 break-all text-sm text-cyan-300">
                          {profile.email || "No email recorded"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                          <span>
                            <span className="text-slate-500">Phone:</span>{" "}
                            {profile.phone || "Not provided"}
                          </span>
                          <span>
                            <span className="text-slate-500">Location:</span>{" "}
                            {profile.location || "Not provided"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium capitalize text-slate-300">
                          {profile.role || "Unassigned role"}
                        </span>

                        {profile.role === "admin" &&
                          profile.student_status === "pending" && (
                            <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-xs font-medium text-orange-300">
                              Pending administrator
                            </span>
                          )}

                        {profile.role === "student" &&
                          adminApplicationsByUserId.get(profile.id) ===
                            "pending" && (
                            <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-xs font-medium text-orange-300">
                              Pending admin application
                            </span>
                          )}

                        {profile.role === "student" && (
                          <span
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                              profile.student_status === "approved"
                                ? "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                                : profile.student_status === "pending"
                                  ? "border-orange-400/20 bg-orange-400/10 text-orange-300"
                                  : "border-white/10 bg-white/[0.04] text-slate-400"
                            }`}
                          >
                            {profile.student_status || "Status unavailable"}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                      Registered{" "}
                      {profile.created_at
                        ? new Date(profile.created_at).toLocaleDateString(
                            "en-KE",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "date unavailable"}
                    </p>

                    {["active", "blocked"].includes(
                      profile.account_status ?? "",
                    ) &&
                      (adminApplicationsByUserId.get(profile.id) === "pending"
                        ? adminProfile.role === "superadmin"
                        : (profile.role === "student" &&
                            !adminApplicationsByUserId.has(profile.id)) ||
                          (profile.role === "admin" &&
                            adminProfile.role === "superadmin") ||
                          (adminApplicationsByUserId.has(profile.id) &&
                            adminProfile.role === "superadmin")) && (
                        <UserAccountControls
                          userId={profile.id}
                          userRole={profile.role}
                          viewerRole={adminProfile.role}
                          studentStatus={profile.student_status}
                          adminApplicationStatus={
                            adminApplicationsByUserId.get(profile.id) ?? null
                          }
                          accountStatus={profile.account_status}
                          isMock={mockMode}
                        />
                      )}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-14 text-center">
              <h3 className="text-lg font-semibold text-white">
                No users found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                Try a different search term or reset the filters to see more
                accounts.
              </p>
            </div>
          )}

          {!usersError && (users?.length ?? 0) === 100 && (
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Showing the latest 100 matching profiles. Refine your search to
              find a specific account.
            </p>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          IICK Administration · Access restricted to authorised administrators.
        </footer>
      </div>
    </main>
  );
}
