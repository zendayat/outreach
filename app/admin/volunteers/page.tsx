import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import { mockVolunteers } from "@/lib/admin/mock-data";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string }>;

type VolunteerRecord = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  available_from: string;
  experience: string;
  status: string;
  submitted_at: string;
};

function formatDate(value: string) {
  if (!value) return "Not provided";

  // Date-only values are kept on their intended calendar date.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
}

export default async function AdminVolunteersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();

  // Fix: Authenticate on the server before exposing application details.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fix: Verify the user's authoritative admin role and account status.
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

  // Only approved administrators and active superadmins
  // may access volunteer management.
  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    redirect("/");
  }

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const normalizedQuery = query.toLocaleLowerCase();
  const mockMode = isAdminMockMode();

  let volunteers: VolunteerRecord[] = [];
  let loadError: string | null = null;

  if (mockMode) {
    volunteers = mockVolunteers;
  } else {
    // Fix: Retrieve only the fields required by the read-only volunteers page.
    const { data, error } = await supabase
      .from("volunteers")
      .select(
        "id, full_name, email, phone, location, available_from, experience, status, submitted_at",
      )
      .order("submitted_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Admin volunteers query failed:", error.message);
      loadError =
        "Volunteer applications could not be loaded. Check the database read policy and try again.";
    } else {
      volunteers = (data ?? []) as VolunteerRecord[];
    }
  }

  // Fix: Search the retrieved records without interpolating user input into a database filter.
  const filteredVolunteers = volunteers.filter((volunteer) =>
    [volunteer.full_name, volunteer.email, volunteer.phone, volunteer.location]
      .join(" ")
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  );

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
                Volunteers
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Review volunteer applications, availability and experience, and
                find contact details for follow-up.
              </p>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {adminProfile.role === "superadmin"
                ? "Superadmin"
                : "Administrator"}
            </span>
          </div>
        </header>

        <section aria-labelledby="volunteers-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="volunteers-heading" className="text-xl font-semibold">
                Volunteer applications
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Search by name, email, phone or location.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {mockMode
                ? `${filteredVolunteers.length} application${filteredVolunteers.length === 1 ? "" : "s"} shown`
                : loadError
                  ? "Unable to load applications"
                  : `${filteredVolunteers.length} application${filteredVolunteers.length === 1 ? "" : "s"} shown`}
            </span>
          </div>

          <form
            action="/admin/volunteers"
            method="GET"
            className="mb-7 rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6"
          >
            <label className="block text-sm font-medium text-slate-300">
              Search applications
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Enter a name, email, phone or location..."
                maxLength={100}
                className={inputClass}
              />
            </label>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-200"
              >
                Search applications
              </button>

              <Link
                href="/admin/volunteers"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
              >
                Clear search
              </Link>
            </div>
          </form>

          {loadError ? (
            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] p-6 sm:p-8">
              <p className="text-sm font-semibold text-amber-200">
                Could not load volunteer applications
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {loadError}
              </p>
            </div>
          ) : filteredVolunteers.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-6 py-12 text-center">
              <h3 className="text-lg font-semibold">
                {query
                  ? "No matching applications"
                  : "No volunteer applications yet"}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {query
                  ? "Try another name, email address, phone number or location."
                  : "New applications submitted through the volunteer form will appear here."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredVolunteers.map((volunteer) => (
                <article
                  key={volunteer.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-cyan-400/25 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {volunteer.full_name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {volunteer.location}
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium capitalize text-cyan-300">
                      {volunteer.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Email
                      </p>
                      <a
                        href={`mailto:${volunteer.email}`}
                        className="break-all text-sm text-slate-200 transition hover:text-cyan-300"
                      >
                        {volunteer.email}
                      </a>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Phone
                      </p>
                      <a
                        href={`tel:${volunteer.phone}`}
                        className="text-sm text-slate-200 transition hover:text-cyan-300"
                      >
                        {volunteer.phone}
                      </a>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Available from
                      </p>
                      <p className="text-sm text-slate-200">
                        {formatDate(volunteer.available_from)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                        Submitted
                      </p>
                      <p className="text-sm text-slate-200">
                        {formatDate(volunteer.submitted_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                      Experience
                    </p>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                      {volunteer.experience || "Not provided"}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
                    <a
                      href={`mailto:${volunteer.email}?subject=${encodeURIComponent("Following up on your IICK volunteer application")}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-200"
                    >
                      Contact volunteer{" "}
                      <span className="ml-2" aria-hidden="true">
                        ↗
                      </span>
                    </a>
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
