import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import { mockQuestionDetails } from "@/lib/admin/mock-data";
import QuestionsManager from "./QuestionsManager";

export const dynamic = "force-dynamic";

export default async function AdminQuestionsPage() {
  const supabase = await createClient();

  // Fix: Verify the authenticated user on the server.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Fix: Only authenticated administrators may access this page.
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

  // Only approved administrators and active superadmins
  // may access question management.
  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    redirect("/");
  }

  // Fix: Never expose fictional question fixtures outside development mock mode.
  const mockMode = isAdminMockMode();

  return (
    <main className="min-h-screen bg-[#07172e] px-5 py-10 text-white sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-10 border-b border-white/10 pb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-400">
            Islamic Information Centre Kenya
          </p>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm text-slate-400">
                <a href="/admin" className="transition hover:text-cyan-300">
                  Admin Dashboard
                </a>{" "}
                <span aria-hidden="true">/</span> Questions
              </p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Questions &amp; Enquiries
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                Review incoming questions, acknowledge each enquiry, and prepare
                a response.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {adminProfile.role === "superadmin"
                ? "Superadmin"
                : "Administrator"}
            </span>
          </div>
        </header>

        {mockMode ? (
          <QuestionsManager initialQuestions={mockQuestionDetails} />
        ) : (
          <section className="rounded-2xl border border-orange-400/20 bg-orange-400/[0.06] p-6 sm:p-8">
            <p className="text-sm font-semibold text-orange-300">
              Question management is not connected yet
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              The real questions table and its acknowledgement workflow need to
              be confirmed before records can be loaded or changed safely. No
              question data has been modified.
            </p>
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 pt-5 text-xs text-slate-500">
          IICK Administration · Access restricted to authorised administrators.
        </footer>
      </div>
    </main>
  );
}
