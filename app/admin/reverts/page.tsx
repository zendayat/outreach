import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import { mockNewReverts } from "@/lib/admin/mock-data";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string }>;
type NewRevert = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  notes: string | null;
  status: string;
  submitted_at: string;
  contacted_at: string | null;
  contacted_by: string | null;
};
export default async function AdminRevertsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();

  // Fix: Authenticate on the server before exposing any admin information.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fix: Verify the authenticated user's authoritative admin role.
  const { data: adminProfile, error: adminError } = await supabase
    .from("profiles")
    .select("full_name, role, account_status")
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

  // Require approved administrator access before loading revert records.
  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    redirect("/");
  }

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const normalizedQuery = query.toLocaleLowerCase();
  const mockMode = isAdminMockMode();

  // Fix: Only fictional development records are rendered in mock mode.
  let reverts: NewRevert[] = [];
  let revertsError: string | null = null;

  if (mockMode) {
    reverts = mockNewReverts
      .filter((revert) =>
        [revert.full_name, revert.email, revert.phone, revert.location]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 100)
      .map((revert) => ({
        id: revert.id,
        full_name: revert.full_name,
        email: revert.email || null,
        phone: revert.phone || null,
        location: revert.location || null,
        notes: null,
        status: "pending",
        submitted_at: revert.created_at,
        contacted_at: null,
        contacted_by: null,
      }));
  } else {
    let request = supabase
      .from("new_reverts")
      .select(
        "id, full_name, email, phone, location, notes, status, submitted_at, contacted_at, contacted_by",
      )
      .order("submitted_at", { ascending: false })
      .limit(100);

    if (query) {
      const escapedQuery = query.replace(/[,%()]/g, "");
      request = request.or(
        `full_name.ilike.%${escapedQuery}%,email.ilike.%${escapedQuery}%,phone.ilike.%${escapedQuery}%,location.ilike.%${escapedQuery}%`,
      );
    }

    const { data, error } = await request;

    if (error) {
      console.error("Failed to load new revert enquiries:", error);
      revertsError = "We couldn't load registrations. Please try again.";
    } else {
      reverts = (data ?? []) as NewRevert[];
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#0b203d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10";

  return (
    <main className="min-h-screen bg-[#07172e] px-5 py-10 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-8 border-b border-white/10 pb-7">
          <Link
            href="/admin"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
          >
            <span aria-hidden="true">←</span> Back to dashboard
          </Link>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-400">
            Islamic Information Centre Kenya
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                New Reverts
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Review outreach registrations and find contact details to follow
                up with people who have recently embraced Islam.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {adminProfile.role === "superadmin"
                ? "Superadmin"
                : "Administrator"}
            </span>
          </div>
        </header>

        <section aria-labelledby="reverts-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="reverts-heading" className="text-xl font-semibold">
                Outreach registrations
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Search by name, email, phone, or location.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {`${reverts.length} registration${reverts.length === 1 ? "" : "s"} shown`}
            </span>
          </div>

          <form
            action="/admin/reverts"
            method="GET"
            className="mb-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6"
          >
            <label className="block text-sm font-medium text-slate-300">
              Search registrations
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Enter a name, email, phone, or location..."
                maxLength={100}
                className={inputClass}
              />
            </label>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-200"
              >
                Search registrations
              </button>
              <Link
                href="/admin/reverts"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
              >
                Clear search
              </Link>
            </div>
          </form>

          {revertsError ? (
            <div
              role="alert"
              className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] p-6 sm:p-8"
            >
              <p className="text-sm font-semibold text-amber-200">
                Unable to load registrations
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {revertsError}
              </p>
            </div>
          ) : reverts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-12 text-center">
              <h3 className="text-lg font-semibold">No registrations found</h3>
              <p className="mt-2 text-sm text-slate-400">
                Try another name, email address, phone number, or location.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {reverts.map((revert) => (
                <article
                  key={revert.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-cyan-400/25 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {revert.full_name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {revert.location || "Location not provided"}
                      </p>
                    </div>
                    <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-300">
                      New registration
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Email
                      </p>

                      {revert.email ? (
                        <a
                          href={`mailto:${revert.email}`}
                          className="break-all text-slate-200 transition hover:text-cyan-300"
                        >
                          {revert.email}
                        </a>
                      ) : (
                        <p className="text-slate-400">Email not provided</p>
                      )}
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Phone
                      </p>

                      {revert.phone ? (
                        <a
                          href={`tel:${revert.phone}`}
                          className="text-slate-200 transition hover:text-cyan-300"
                        >
                          {revert.phone}
                        </a>
                      ) : (
                        <p className="text-slate-400">
                          Phone number not provided
                        </p>
                      )}
                    </div>

                    {revert.notes && (
                      <div className="mt-5 border-t border-white/10 pt-4">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-cyan-300">
                          Personal message
                        </p>

                        <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
                          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-200">
                            {revert.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <p className="text-xs text-slate-500">
                      Registered{" "}
                      {new Date(revert.submitted_at).toLocaleDateString(
                        "en-KE",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Africa/Nairobi",
                        },
                      )}
                    </p>

                    {revert.email && (
                      <a
                        href={`mailto:${revert.email}?subject=${encodeURIComponent("Following up on your IICK registration")}`}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-200"
                      >
                        Reach out{" "}
                        <span className="ml-2" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          IICK Administration · Access restricted to authorised administrators.
        </footer>
      </div>
    </main>
  );
}
