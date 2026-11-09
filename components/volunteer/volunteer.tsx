"use client";

import { useState, type FormEvent } from "react";
import Footer from "@/components/landing/Footer";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Download,
  MapPin,
  UserRound,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";
import { submitVolunteerApplication } from "@/app/volunteer/actions";

export default function Volunteer() {
  const [hasExperience, setHasExperience] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity() || submitting) return;

    const formData = new FormData(form);

    const result = await submitVolunteerApplication({
      fullName: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      availableFrom: String(formData.get("availableFrom") ?? ""),
      hasExperience: hasExperience as "Yes" | "No",
      experienceDetails: String(formData.get("experienceDetails") ?? "").trim(),
      acceptedTerms: formData.get("terms") === "on",
    });

    setSubmitting(false);

    if (result.success) {
      setSubmitted(true);
      setErrorMessage("");
      form.reset();
      setHasExperience("");
      return;
    }

    setErrorMessage(result.message);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07172e] text-white">
      {/* Subtle IICK background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/assets/bluebg.png')] bg-cover bg-center opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07172e]/75 via-[#07172e]/90 to-[#07172e]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        {/* Back navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-plex text-sm font-semibold text-cyan-300 transition hover:text-orange-400"
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>

        {/* Page heading */}
        <header className="mx-auto mb-10 mt-12 max-w-3xl text-center sm:mb-14 sm:mt-16">
          <div className="mx-auto mb-5 w-fit border border-cyan-400 px-3 py-1.5">
            <span className="font-plex text-sm font-bold text-orange-400">
              ISLAMIC INFORMATION CENTRE KENYA
            </span>
          </div>

          <h1 className="font-plex font-extrabold leading-tight">
            <span className="text-cyan-300 text-[1.8rem] sm:text-[3rem]">
              BE PART OF THE DA&apos;WAH
            </span>
            <span className="block text-orange-500 text-[1rem]">
              UNTIL ISLAM ENTERS EVERY HOME
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl font-plex text-base leading-7 text-white/75 sm:text-md sm:leading-8">
            Share authentic knowledge, help clarify misconceptions, and serve
            your community. Tell us about yourself and how you would like to
            contribute.
          </p>
        </header>

        {/* Application */}
        <section className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center border border-cyan-400/60 bg-cyan-400/10">
              <UserRound size={25} className="text-orange-400" />
            </div>

            <div>
              <p className="font-plex text-sm font-bold text-orange-400">
                JOIN THE TEAM
              </p>
              <h2 className="font-plex text-xl font-bold text-cyan-300 sm:text-2xl">
                Volunteer application
              </h2>
            </div>
          </div>

          <div className="border-t border-cyan-400/40 bg-[#0a1c35]/85 shadow-xl shadow-black/20">
            <form
              onSubmit={handleSubmit}
              className="space-y-7 p-5 sm:p-8 lg:p-10"
            >
              <p className="font-plex text-sm leading-6 text-white/60">
                Complete the details below. Fields marked with an asterisk (*)
                are required.
              </p>

              {/* Personal details */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Full name *
                  </label>
                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400"
                    />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={150}
                      required
                      placeholder="Your full name"
                      className="h-12 w-full border border-white/15 bg-[#07172e] pl-10 pr-3 font-plex text-sm text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Email address *
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      placeholder="you@example.com"
                      className="h-12 w-full border border-white/15 bg-[#07172e] pl-10 pr-3 font-plex text-sm text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Phone / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400"
                    />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      maxLength={40}
                      required
                      placeholder="+254 7XX XXX XXX"
                      className="h-12 w-full border border-white/15 bg-[#07172e] pl-10 pr-3 font-plex text-sm text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Current location *
                  </label>
                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400"
                    />
                    <input
                      id="location"
                      name="location"
                      type="text"
                      autoComplete="address-level2"
                      maxLength={150}
                      required
                      placeholder="Town, city, or area"
                      className="h-12 w-full border border-white/15 bg-[#07172e] pl-10 pr-3 font-plex text-sm text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="availableFrom"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Available from *
                  </label>
                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400"
                    />
                    <input
                      id="availableFrom"
                      name="availableFrom"
                      type="date"
                      required
                      className="h-12 w-full border border-white/15 bg-[#07172e] pl-10 pr-3 font-plex text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* Terms */}
              <div className="border-t border-white/10 pt-6">
                <h3 className="font-plex font-bold text-cyan-300">
                  Terms and requirements
                </h3>
                <p className="mt-2 font-plex text-sm leading-6 text-white/65">
                  Please read the volunteer terms before submitting your
                  application.
                </p>

                <a
                  href="/documents/volunteer-terms.pdf"
                  download
                  className="mt-3 inline-flex items-center gap-2 font-plex text-sm font-semibold text-orange-400 transition hover:text-cyan-300"
                >
                  <Download size={17} />
                  Download terms and requirements (PDF)
                </a>

                <label className="mt-4 flex cursor-pointer items-start gap-3 font-plex text-sm leading-6 text-white/80">
                  <input
                    type="checkbox"
                    name="terms"
                    required
                    className="mt-1 size-4 shrink-0 accent-cyan-400"
                  />
                  <span>
                    I have read, understood, and agree to the volunteer terms
                    and requirements. *
                  </span>
                </label>
              </div>

              {/* Experience */}
              <fieldset className="border-t border-white/10 pt-6">
                <legend className="mb-4 font-plex text-sm font-semibold leading-6 text-white/90">
                  Do you have experience in da&apos;wah, volunteering, teaching,
                  or a related field? *
                </legend>

                <div className="grid grid-cols-2 gap-3">
                  {["Yes", "No"].map((option) => (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center justify-center gap-3 px-4 py-3 font-plex text-sm font-semibold transition ${
                        hasExperience === option
                          ? "border border-cyan-400 bg-cyan-400/10 text-cyan-300"
                          : "border border-white/15 bg-[#07172e] text-white/75 hover:border-cyan-400/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name="experience"
                        value={option}
                        required
                        checked={hasExperience === option}
                        onChange={() => setHasExperience(option)}
                        className="accent-cyan-400"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Experience details */}
              {hasExperience === "Yes" && (
                <div>
                  <label
                    htmlFor="experienceDetails"
                    className="mb-2 block font-plex text-sm font-semibold text-white/90"
                  >
                    Tell us about your experience *
                  </label>
                  <textarea
                    id="experienceDetails"
                    name="experienceDetails"
                    required
                    maxLength={5000}
                    rows={4}
                    placeholder="Describe your previous experience, responsibilities, and relevant skills..."
                    className="w-full resize-y border border-white/15 bg-[#07172e] px-4 py-3 font-plex text-sm leading-6 text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
              )}

              {hasExperience === "No" && (
                <>
                  <p className="border-l-2 border-orange-400 pl-4 font-plex text-sm leading-6 text-white/70">
                    No previous experience? That&apos;s fine. You can still
                    apply and tell us where you would like to contribute.
                  </p>

                  <div>
                    <label
                      htmlFor="experienceDetails"
                      className="mb-2 block font-plex text-sm font-semibold text-white/90"
                    >
                      What would you like to contribute? *
                    </label>
                    <textarea
                      id="experienceDetails"
                      name="experienceDetails"
                      required
                      maxLength={5000}
                      rows={4}
                      placeholder="Share your interests, skills, or what you hope to learn..."
                      className="w-full resize-y border border-white/15 bg-[#07172e] px-4 py-3 font-plex text-sm leading-6 text-white outline-none transition placeholder:text-white/35 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || submitted}
                className="group flex w-full items-center justify-center gap-3 border-2 border-white bg-orange-400 px-5 py-3.5 font-plex font-bold text-[#0b0257] transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1c35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "SUBMITTING APPLICATION..."
                  : submitted
                    ? "APPLICATION SUBMITTED"
                    : "SUBMIT APPLICATION"}
                {!submitting && !submitted && (
                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

              {errorMessage && (
                <p
                  role="alert"
                  className="border border-red-400/30 bg-red-400/5 p-4 font-plex text-sm leading-6 text-red-200"
                >
                  {errorMessage}
                </p>
              )}

              {submitted && (
                <p
                  role="status"
                  className="flex items-start gap-2 border border-cyan-400/30 bg-cyan-400/5 p-4 font-plex text-sm leading-6 text-cyan-100"
                >
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                  Your volunteer application has been received successfully.
                  Thank you for your interest in serving with IICK.
                </p>
              )}
            </form>
          </div>
        </section>

        <p className="mt-8 text-center font-plex text-sm text-white/50">
          Thank you for your interest in serving with IICK.
        </p>
      </div>
      <Footer />
    </main>
  );
}
