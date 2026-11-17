"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          "Unable to sign in. Please check your email and password.",
        );
        return;
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        await supabase.auth.signOut();
        setErrorMessage("Unable to verify your account. Please try again.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, student_status, account_status")
        .eq("id", user.id)
        .maybeSingle();
      if (profileError || !profile) {
        await supabase.auth.signOut();
        setErrorMessage(
          "Your account profile could not be verified. Please contact IICK.",
        );
        return;
      }
      // Fix: Deny access to blocked accounts.
      if (profile.account_status !== "active") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Your account is currently blocked. Please contact IICK for assistance.",
        );
        return;
      }

      if (profile.role === "admin") {
        // A pending admin must not gain access based on role alone.
        const { data: application, error: applicationError } = await supabase
          .from("admin_applications")
          .select("status")
          .eq("user_id", user.id)
          .maybeSingle();

        if (
          applicationError ||
          profile.student_status !== "not_applicable" ||
          (application && application.status !== "approved")
        ) {
          await supabase.auth.signOut();

          setErrorMessage(
            "Your administrator account is awaiting superadmin approval or is not authorized.",
          );
          return;
        }

        router.replace("/admin");
        router.refresh();
        return;
      }

      if (profile.role === "superadmin") {
        router.replace("/admin");
        router.refresh();
        return;
      }

      if (profile.role === "student") {
        if (profile.student_status !== "approved") {
          await supabase.auth.signOut();

          setErrorMessage(
            "Your student account is awaiting administrator approval.",
          );
          return;
        }

        router.replace("/student");
        router.refresh();
        return;
      }

      await supabase.auth.signOut();
      setErrorMessage("Your account has an unrecognized access role.");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#07172e] text-white">
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/assets/bluebg.png')] bg-cover bg-center opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07172e]/65 via-[#07172e]/85 to-[#07172e]"
      />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Back link */}
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition-colors hover:text-orange-400"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>
        </div>

        {/* Login content */}
        <section className="mx-auto flex w-[90vw] flex-1 flex-col justify-center px-5 py-12 sm:w-[60%]">
          {/* Branded heading */}
          <header className="mb-8 text-center">
            <div className="mx-auto mb-5 w-fit border border-cyan-400 px-3 py-1.5">
              <span className="font-plex text-sm font-bold text-orange-400">
                ISLAMIC INFORMATION CENTRE KENYA
              </span>
            </div>

            <h1 className="font-plex font-extrabold leading-tight">
              <span className="text-[1.8rem] text-cyan-300 sm:text-[3rem]">
                WELCOME BACK
              </span>
              <span className="block text-[1rem] text-orange-500">
                BRINGING THE MESSAGE OF TRUTH TO THE WORLD
              </span>
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-300 sm:text-base">
              Sign in to access your IICK account and administrative services.
            </p>
          </header>

          {/* Form */}
          <div className="border-t-2 border-cyan-400 bg-[#0a1c35]/90 px-5 py-7 shadow-xl shadow-black/20 sm:px-8 sm:py-9">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-orange-400/60 bg-[#07172e] text-orange-400">
                <LockKeyhole size={21} />
              </div>

              <div>
                <p className="font-plex text-xs font-bold tracking-wide text-orange-400">
                  ACCOUNT ACCESS
                </p>
                <h2 className="text-xl font-bold text-cyan-300">Sign In</h2>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-200"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    aria-hidden="true"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full border border-white/15 bg-[#07172e] pl-11 pr-4 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-200"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    aria-hidden="true"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full border border-white/15 bg-[#07172e] pl-11 pr-12 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 transition-colors hover:text-cyan-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Authentication feedback */}
              {errorMessage && (
                <p
                  role="alert"
                  className="border border-orange-400/40 bg-orange-400/10 px-4 py-3 text-sm leading-6 text-orange-200"
                >
                  {errorMessage}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 border border-white bg-orange-400 px-5 font-plex text-sm font-extrabold text-[#07172e] transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "SIGNING IN..." : "SIGN IN"}
                {!isSubmitting && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="my-6 border-t border-cyan-400/30" />

            <p className="text-center text-xs leading-5 text-slate-400">
              Don't have an account?{" "}
              <Link
                href="/sign"
                className="font-semibold text-orange-400 transition-colors hover:text-cyan-300"
              >
                Sign Up
              </Link>
            </p>

            <p className="text-center text-xs leading-5 text-slate-400">
              Need help accessing your account?{" "}
              <Link
                href="/contact"
                className="font-semibold text-orange-400 transition-colors hover:text-cyan-300"
              >
                Contact IICK
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
