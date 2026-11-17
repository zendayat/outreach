"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Globe2,
  Users,
  ShieldCheck,
  Info,
  X,
} from "lucide-react";

export default function SignUp() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("");
  const [gender, setGender] = useState("");
  const [accountType, setAccountType] = useState("student");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("");
  const [isMuslim, setIsMuslim] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setErrorMessage("");
    setSuccessMessage("");
    if (!phone.trim()) {
      setErrorMessage("Phone number is required.");
      return;
    }

    if (!/^\+?[0-9()\-\s]{7,25}$/.test(phone.trim())) {
      setErrorMessage("Please enter a valid phone number.");
      return;
    }

    if (!locality.trim()) {
      setErrorMessage("Locality is required.");
      return;
    }

    if (!isMuslim) {
      setErrorMessage("Please select your Muslim status.");
      return;
    }

    // Non-Muslim visitors can use the public resources without an account.
    if (isMuslim === "no") {
      setShowInfo(true);
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Your password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            phone: phone.trim(),
            location: locality.trim(),
            gender,
            date_of_birth: dob,
            nationality: nationality.trim(),
            account_type_requested:
              accountType === "admin" ? "admin" : "student",
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (!data.user) {
        setErrorMessage(
          "We couldn't confirm that your account was created. Please try again.",
        );
        return;
      }

      setPassword("");
      setConfirmPassword("");

      if (!data.session) {
        setSuccessMessage(
          accountType === "admin"
            ? "Your administrator application has been received. Check your email for a confirmation link. Your application will require superadministrator approval."
            : "Your registration has been received. Check your email for a confirmation link before signing in. Your student access will still require approval.",
        );
      } else {
        setSuccessMessage(
          accountType === "admin"
            ? "Your account has been created and your administrator application is pending superadministrator approval."
            : "Your account has been created. Your student access is pending administrator approval.",
        );
      }
    } catch {
      setErrorMessage(
        "Something went wrong while creating your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function continueAsGuest() {
    setShowInfo(false);
    router.push("/");
  }

  function resetSignUp() {
    setName("");
    setEmail("");
    setGender("");
    setAccountType("student");
    setDob("");
    setNationality("");
    setIsMuslim("");
    setPrivacyConsent(false);
    setShowInfo(false);
    setPhone("");
    setLocality("");
  }

  const inputClass =
    "h-12 w-full border border-white/15 bg-[#07172e] px-4 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-200";

  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-orange-400";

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

        {/* Sign-up content */}
        <section className="mx-auto flex w-[90vw] flex-1 flex-col justify-center px-1 py-12 sm:w-[70%] sm:px-5 lg:w-[60%]">
          {/* Branded heading */}
          <header className="mb-8 text-center">
            <div className="mx-auto mb-5 w-fit border border-cyan-400 px-3 py-1.5">
              <span className="font-plex text-sm font-bold text-orange-400">
                ISLAMIC INFORMATION CENTRE KENYA
              </span>
            </div>

            <h1 className="font-plex font-extrabold leading-tight">
              <span className="text-[1.8rem] text-cyan-300 sm:text-[3rem]">
                JOIN THE COMMUNITY
              </span>
              <span className="block text-[0.85rem] text-orange-500 sm:text-base">
                LEARN. REFLECT. GROW.
              </span>
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-300 sm:text-base">
              Create your profile to personalize your learning experience with
              IICK.
            </p>
          </header>

          {/* Form card */}
          <div className="border-t-2 border-cyan-400 bg-[#0a1c35]/90 px-5 py-7 shadow-xl shadow-black/20 sm:px-8 sm:py-9">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-orange-400/60 bg-[#07172e] text-orange-400">
                <UserRound size={21} />
              </div>

              <div>
                <p className="font-plex text-xs font-bold tracking-wide text-orange-400">
                  YOUR PROFILE
                </p>
                <h2 className="text-xl font-bold text-cyan-300">Sign Up</h2>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full name */}
              <div>
                <label htmlFor="name" className={labelClass}>
                  Full Name
                </label>

                <div className="relative">
                  <UserRound size={18} className={iconClass} />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email Address
                </label>

                <div className="relative">
                  <Mail size={18} className={iconClass} />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* Phone number and locality */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number <span className="text-orange-400">*</span>
                  </label>

                  <div className="relative">
                    <Phone size={18} className={iconClass} />

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="e.g. +254712345678"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      required
                      maxLength={25}
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="locality" className={labelClass}>
                    Locality <span className="text-orange-400">*</span>
                  </label>

                  <div className="relative">
                    <MapPin size={18} className={iconClass} />

                    <input
                      id="locality"
                      name="locality"
                      type="text"
                      autoComplete="address-level2"
                      placeholder="e.g. Nairobi, Mombasa"
                      value={locality}
                      onChange={(event) => setLocality(event.target.value)}
                      required
                      maxLength={100}
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={inputClass}
                  placeholder="At least 8 characters"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={inputClass}
                  placeholder="Enter your password again"
                />
              </div>

              {/* Gender + account type */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="gender" className={labelClass}>
                    Gender
                  </label>

                  <select
                    id="gender"
                    name="gender"
                    value={gender}
                    onChange={(event) => setGender(event.target.value)}
                    required
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="" disabled>
                      Select gender
                    </option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="accountType" className={labelClass}>
                    I am joining as a
                  </label>

                  <select
                    id="accountType"
                    name="accountType"
                    value={accountType}
                    onChange={(event) => setAccountType(event.target.value)}
                    required
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="student">Student / Learner</option>
                    <option value="admin">Administrator</option>
                  </select>

                  {accountType === "admin" && (
                    <p className="mt-2 text-xs leading-5 text-orange-300">
                      Selecting administrator does not grant admin access.
                      Administrative access must be authorized separately.
                    </p>
                  )}
                </div>
              </div>

              {/* Date of birth */}
              <div>
                <label htmlFor="dob" className={labelClass}>
                  Date of Birth
                </label>

                <div className="relative">
                  <CalendarDays size={18} className={iconClass} />

                  <input
                    id="dob"
                    name="dob"
                    type="date"
                    autoComplete="bday"
                    max={new Date().toISOString().split("T")[0]}
                    value={dob}
                    onChange={(event) => setDob(event.target.value)}
                    required
                    className={`${inputClass} pl-11 [color-scheme:dark]`}
                  />
                </div>
              </div>

              {/* Nationality */}
              <div>
                <label htmlFor="nationality" className={labelClass}>
                  Nationality
                </label>

                <div className="relative">
                  <Globe2 size={18} className={iconClass} />

                  <input
                    id="nationality"
                    name="nationality"
                    type="text"
                    autoComplete="country-name"
                    placeholder="e.g. Kenyan"
                    value={nationality}
                    onChange={(event) => setNationality(event.target.value)}
                    required
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* Muslim status */}
              <fieldset>
                <legend className={labelClass}>Are you a Muslim?</legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { value: "yes", label: "Yes, I am a Muslim" },
                    { value: "no", label: "No, I am not a Muslim" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 py-3 text-sm transition-colors ${
                        isMuslim === option.value
                          ? "border-cyan-400 bg-cyan-400/10 text-cyan-200"
                          : "border-white/15 bg-[#07172e] text-slate-300 hover:border-cyan-400/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name="isMuslim"
                        value={option.value}
                        checked={isMuslim === option.value}
                        onChange={(event) => setIsMuslim(event.target.value)}
                        required
                        className="accent-cyan-400"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>

                <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-400">
                  <Info size={15} className="mt-0.5 shrink-0 text-orange-400" />
                  Everyone is welcome to learn about Islam, regardless of their
                  faith or background.
                </p>
              </fieldset>

              {/* Privacy consent */}
              <label className="flex cursor-pointer items-start gap-3 border border-white/10 bg-[#07172e]/70 p-4">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(event) => setPrivacyConsent(event.target.checked)}
                  required
                  className="mt-1 accent-cyan-400"
                />

                <span className="text-xs leading-5 text-slate-300">
                  I understand that the information I provide may be used to
                  manage my profile and support my IICK learning experience. I
                  have read the{" "}
                  <Link
                    href="/privacy"
                    className="font-semibold text-orange-400 underline underline-offset-2 hover:text-cyan-300"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {errorMessage && (
                <p role="alert" className="text-sm text-red-300">
                  {errorMessage}
                </p>
              )}

              {successMessage && (
                <p role="status" className="text-sm text-cyan-300">
                  {successMessage}{" "}
                  <Link href="/login" className="underline underline-offset-4">
                    Sign in
                  </Link>
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 border border-white bg-orange-400 px-5 font-plex text-sm font-extrabold text-[#07172e] transition-colors hover:bg-cyan-300"
              >
                {isSubmitting ? "CREATING ACCOUNT..." : "CREATE PROFILE"}
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="my-6 border-t border-cyan-400/30" />

            <p className="text-center text-xs leading-5 text-slate-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-orange-400 transition-colors hover:text-cyan-300"
              >
                Sign In
              </Link>
            </p>

            <p className="mt-3 text-center text-xs leading-5 text-slate-400">
              Need help?{" "}
              <Link
                href="/contact"
                className="font-semibold text-orange-400 transition-colors hover:text-cyan-300"
              >
                Contact IICK
              </Link>
            </p>

            <div className="mt-6 flex items-start gap-3 border border-cyan-400/20 bg-[#07172e]/70 p-4">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-cyan-300"
              />

              <p className="text-xs leading-5 text-slate-400">
                <span className="font-semibold text-cyan-300">
                  Learning is open to everyone.
                </span>{" "}
                You can explore IICK&apos;s public resources without creating an
                account. An account is not a requirement for learning about
                Islam.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Non-Muslim information modal */}
      {showInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-modal-title"
        >
          <div className="relative my-auto w-full max-w-md border-t-2 border-cyan-400 bg-[#0a1c35] p-6 shadow-2xl shadow-black/50 sm:p-8">
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              aria-label="Close message"
              className="absolute right-4 top-4 text-slate-400 transition-colors hover:text-orange-400"
            >
              <X size={20} />
            </button>

            <div className="mb-5 flex h-12 w-12 items-center justify-center border border-orange-400/50 bg-[#07172e] text-orange-400">
              <Info size={24} />
            </div>

            <p className="font-plex text-xs font-bold tracking-widest text-orange-400">
              EVERYONE IS WELCOME
            </p>

            <h2
              id="guest-modal-title"
              className="mt-2 font-plex text-2xl font-extrabold leading-tight text-cyan-300 sm:text-3xl"
            >
              All functionalities are available without log-in.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-300">
              As a non-student, you can explore our essential public resources,
              learn about Islam, read articles, or contact us, even without
              logging in. We welcome sincere questions and respectful learning
              from everyone.
            </p>

            <button
              type="button"
              onClick={continueAsGuest}
              className="mt-7 flex h-12 w-full items-center justify-center gap-2 border border-white bg-orange-400 px-5 font-plex text-sm font-extrabold text-[#07172e] transition-colors hover:bg-cyan-300"
            >
              CONTINUE TO HOME
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              onClick={resetSignUp}
              className="mt-4 w-full py-2 text-sm font-semibold text-slate-400 transition-colors hover:text-cyan-300"
            >
              Return to sign up
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
