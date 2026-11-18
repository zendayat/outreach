import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import ApplicationReviewControls from "./ApplicationReviewControls";

export const dynamic = "force-dynamic";

type ApplicationRow = {
  id: string;
  user_id: string;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
};

type ApplicantProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
};

export default async function AdminApplicationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: adminProfile, error: adminError } = await supabase
    .from("profiles")
    .select("full_name, email, role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (
    adminError ||
    !adminProfile ||
    adminProfile.account_status !== "active" ||
    !["admin", "superadmin"].includes(adminProfile.role)
  ) {
    redirect("/");
  }

  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    redirect("/");
  }

  const mockMode = isAdminMockMode();

  let applications: ApplicationRow[] = [];
  let applicantsById = new Map<string, ApplicantProfile>();
  let loadError: string | null = null;

  if (!mockMode) {
    const { data, error } = await supabase
      .from("admin_applications")
      .select("id, user_id, status, submitted_at, reviewed_at, reviewed_by")
      .order("submitted_at", { ascending: false })
      .limit(100);

    if (error) {
      loadError = error.message;
    } else {
      applications = (data ?? []) as ApplicationRow[];

      const userIds = [...new Set(applications.map((item) => item.user_id))];

      if (userIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name, email, phone, location")
          .in("id", userIds);

        if (profilesError) {
          loadError = profilesError.message;
        } else {
          applicantsById = new Map(
            ((profiles ?? []) as ApplicantProfile[]).map((profile) => [
              profile.id,
              profile,
            ]),
          );
        }
      }
    }
  }

  const formatDate = (value: string | null) =>
    value
      ? new Date(value).toLocaleString("en-KE", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "Not available";

  const statusClass = (status: string) => {
    if (status === "approved") {
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
    }

    if (status === "rejected") {
      return "border-orange-400/20 bg-orange-400/10 text-orange-300";
    }

    return "border-white/10 bg-white/[0.04] text-slate-300";
  };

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
                Administrator Applications
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Review requests from users who have applied for administrator
                access.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {adminProfile.role === "superadmin"
                ? "Superadmin"
                : "Administrator"}
            </span>
          </div>
        </header>

        <section aria-labelledby="applications-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="applications-heading" className="text-xl font-semibold">
                Application records
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Latest administrator applications and their review status.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {loadError
                ? "Results unavailable"
                : `${applications.length} application${applications.length === 1 ? "" : "s"} shown`}
            </span>
          </div>

          {loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-orange-400/20 bg-orange-400/10 p-5 text-sm leading-6 text-orange-200"
            >
              We could not load administrator applications. Check the
              admin_applications and profiles SELECT permissions and RLS
              policies, then refresh the page.
            </div>
          ) : mockMode ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-14 text-center">
              <h3 className="text-lg font-semibold text-white">
                No mock applications
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                Mock mode is enabled. Real administrator applications are not
                displayed in mock mode.
              </p>
            </div>
          ) : applications.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
              <div className="divide-y divide-white/[0.08]">
                {applications.map((application) => {
                  const applicant = applicantsById.get(application.user_id);

                  return (
                    <article
                      key={application.id}
                      className="p-5 transition hover:bg-white/[0.025] sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="min-w-0">
                          <h3 className="break-words text-base font-semibold text-white">
                            {applicant?.full_name || "Unnamed applicant"}
                          </h3>

                          <p className="mt-2 break-all text-sm text-cyan-300">
                            {applicant?.email || "No email recorded"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
                            <span>
                              <span className="text-slate-500">Phone:</span>{" "}
                              {applicant?.phone || "Not provided"}
                            </span>

                            <span>
                              <span className="text-slate-500">Location:</span>{" "}
                              {applicant?.location || "Not provided"}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex w-fit shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${statusClass(application.status)}`}
                        >
                          {application.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-3 border-t border-white/[0.08] pt-4 text-xs text-slate-500 sm:grid-cols-2">
                        <p>Submitted: {formatDate(application.submitted_at)}</p>

                        <p>Reviewed: {formatDate(application.reviewed_at)}</p>
                      </div>

                      {application.status === "pending" && (
                        <ApplicationReviewControls
                          userId={application.user_id}
                          isSuperadmin={adminProfile.role === "superadmin"}
                        />
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-14 text-center">
              <h3 className="text-lg font-semibold text-white">
                No applications found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                Administrator applications will appear here when users submit a
                request for administrator access.
              </p>
            </div>
          )}

          {!loadError && applications.length === 100 && (
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Showing the latest 100 applications.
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
