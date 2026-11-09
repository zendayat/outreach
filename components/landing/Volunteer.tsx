"use client";

import { useState, type FormEvent } from "react";
import {
  FaLongArrowAltRight,
  FaUser,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { MdEmail, MdVolunteerActivism } from "react-icons/md";
import { CalendarDays, CheckCircle2, FileText } from "lucide-react";
import { submitVolunteerApplication } from "@/app/volunteer/actions";

const Volunteer = () => {
  const [experience, setExperience] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    setSubmitting(true);
    setErrorMessage("");
    setSubmitted(false);

    try {
      const result = await submitVolunteerApplication({
        fullName: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        location: String(formData.get("location") ?? ""),
        availableFrom: String(formData.get("availableFrom") ?? ""),
        hasExperience: experience === "yes" ? "Yes" : "No",
        experienceDetails: String(formData.get("experienceDetails") ?? ""),
        acceptedTerms: formData.get("terms") === "on",
      });

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      setSubmitted(true);
      setExperience("");
      form.reset();
    } catch {
      setErrorMessage(
        "Something went wrong while submitting your application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle =
    "w-full rounded-sm border-2 border-cyan-400/70 bg-[#0b0257]/80 px-4 py-3 font-plex text-white placeholder:text-white/45 outline-none transition-all duration-300 focus:border-orange-400 focus:bg-[#0b0257]";

  return (
    <section
      id="volunteer"
      className="relative flex min-h-screen w-full flex-col items-center overflow-hidden bg-[#0b0257] py-12"
    >
      {/* Background */}
      <img
        src="/assets/bluebg.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />

      {/* Subtle overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-[#0b0257]/40"
      />

      {/* Page content */}
      <div className="relative z-20 mx-auto flex w-[90vw] max-w-4xl flex-col items-center">
        {/* Heading */}
        <header className="mb-8 w-full text-center">
          <div className="mx-auto mb-4 flex w-fit items-center gap-2 border-2 border-cyan-400 px-3 py-2">
            <MdVolunteerActivism className="text-xl text-orange-400" />
            <span className="font-plex text-sm font-bold tracking-wider text-orange-400">
              BE PART OF THE GOOD
            </span>
          </div>

          <h1 className="font-plex text-4xl font-extrabold leading-tight sm:text-5xl">
            <span className="text-cyan-300">WANT TO</span>
            <span className="text-orange-500"> VOLUNTEER?</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl font-plex text-base leading-relaxed text-white/85 sm:text-lg">
            Help us share the authentic message of Islam, support new Muslims,
            and make Islamic knowledge accessible to others. Whether you have
            experience in Da&apos;wah or are just getting started, we&apos;d
            love to hear from you.
          </p>
        </header>

        {/* Form panel */}
        <div className="w-full rounded-xl border-2 border-orange-500 bg-[#0b0257]/80 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:p-8">
          <div className="mb-7 border-b border-cyan-400/40 pb-5">
            <h2 className="font-plex text-2xl font-extrabold text-cyan-300">
              Let&apos;s get to know you
            </h2>

            <p className="mt-2 font-plex text-sm leading-relaxed text-white/70">
              Fill in the details below to express your interest in volunteering
              with IICK.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Full name */}
            <div>
              <label
                htmlFor="volunteer-name"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <FaUser />
                Full name
              </label>

              <input
                id="volunteer-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={150}
                required
                placeholder="Enter your full name"
                className={inputStyle}
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="volunteer-email"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <MdEmail />
                Email address
              </label>

              <input
                id="volunteer-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                placeholder="Enter your email address"
                className={inputStyle}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="volunteer-phone"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <FaPhoneAlt />
                Phone / WhatsApp number
              </label>

              <input
                id="volunteer-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                required
                placeholder="e.g. +254 7XX XXX XXX"
                className={inputStyle}
              />

              <p className="mt-2 font-plex text-xs text-white/55">
                Include your country code.
              </p>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="volunteer-location"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <FaMapMarkerAlt />
                Where are you based?
              </label>

              <input
                id="volunteer-location"
                name="location"
                type="text"
                autoComplete="address-level2"
                maxLength={150}
                required
                placeholder="e.g. Mombasa, Kenya"
                className={inputStyle}
              />
            </div>

            {/* Availability */}
            <div>
              <label
                htmlFor="volunteer-available-from"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <CalendarDays size={17} />
                When can you start volunteering?
              </label>

              <input
                id="volunteer-available-from"
                name="availableFrom"
                type="date"
                required
                className={`${inputStyle} [color-scheme:dark]`}
              />
            </div>

            {/* Da'wah experience */}
            <fieldset>
              <legend className="mb-3 font-plex text-sm font-bold text-orange-400">
                Do you have experience in Da&apos;wah?
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-sm border-2 p-4 transition-all duration-300 ${
                    experience === "yes"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-cyan-400/60 bg-[#0b0257]/50 text-white hover:border-cyan-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="experienceChoice"
                    value="yes"
                    required
                    checked={experience === "yes"}
                    onChange={() => setExperience("yes")}
                    className="accent-emerald-400"
                  />

                  <span className="font-plex font-semibold">
                    Yes, I have experience
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-sm border-2 p-4 transition-all duration-300 ${
                    experience === "no"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-cyan-400/60 bg-[#0b0257]/50 text-white hover:border-cyan-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="experienceChoice"
                    value="no"
                    required
                    checked={experience === "no"}
                    onChange={() => setExperience("no")}
                    className="accent-emerald-400"
                  />

                  <span className="font-plex font-semibold">
                    No, I&apos;m willing to learn
                  </span>
                </label>
              </div>
            </fieldset>

            {/* Experience / contribution details */}
            {experience && (
              <div>
                <label
                  htmlFor="volunteer-experience-details"
                  className="mb-2 block font-plex text-sm font-bold text-orange-400"
                >
                  {experience === "yes"
                    ? "Tell us about your Da'wah experience"
                    : "Tell us about your skills, interests or what you would like to learn"}
                </label>

                <textarea
                  id="volunteer-experience-details"
                  name="experienceDetails"
                  required
                  maxLength={5000}
                  rows={5}
                  placeholder={
                    experience === "yes"
                      ? "Briefly describe your experience and the work you have been involved in..."
                      : "Tell us how you would like to contribute, what skills you can offer, or what you hope to learn..."
                  }
                  className={`${inputStyle} min-h-32 resize-y`}
                />
              </div>
            )}

            {/* Terms */}
            <div className="border-t border-cyan-400/30 pt-5">
              <label className="flex cursor-pointer items-start gap-3 font-plex text-sm leading-relaxed text-white/80">
                <input
                  type="checkbox"
                  name="terms"
                  required
                  className="mt-1 h-4 w-4 shrink-0 accent-orange-400"
                />

                <span>
                  I have read and agree to the{" "}
                  <a
                    href="/documents/volunteer-terms.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-cyan-300 underline decoration-cyan-300/60 underline-offset-4 transition hover:text-orange-400"
                  >
                    volunteer terms and conditions
                    <FileText size={14} />
                  </a>
                  .
                </span>
              </label>
            </div>

            {/* Error */}
            {errorMessage && (
              <p
                role="alert"
                className="border border-red-400/40 bg-red-500/10 p-4 font-plex text-sm leading-relaxed text-red-200"
              >
                {errorMessage}
              </p>
            )}

            {/* Success */}
            {submitted && (
              <p
                role="status"
                className="flex items-start gap-2 border border-cyan-400/30 bg-cyan-400/5 p-4 font-plex text-sm leading-relaxed text-cyan-100"
              >
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                Your volunteer application has been submitted successfully.
                Jazakum Allahu khayran for your interest in supporting IICK.
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="group mt-2 flex w-full items-center justify-center gap-3 border-2 border-white bg-orange-400 px-5 py-4 font-['Plex_Sans',sans-serif] font-extrabold text-[#0b0257] transition-all duration-300 hover:border-cyan-200 hover:bg-orange-300 hover:shadow-[0_0_24px_rgba(251,146,60,0.2)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {submitting
                  ? "SUBMITTING APPLICATION..."
                  : "SUBMIT VOLUNTEER APPLICATION"}
              </span>

              {!submitting && (
                <FaLongArrowAltRight className="text-xl transition-transform duration-300 group-hover:translate-x-1" />
              )}
            </button>

            <p className="text-center font-plex text-xs leading-relaxed text-white/55">
              Your application will be securely submitted to IICK for review.
            </p>
          </form>
        </div>

        {/* Closing message */}
        <div className="mt-8 max-w-2xl text-center">
          <p className="font-aref text-2xl font-bold text-orange-400">
            Be a means of goodness.
          </p>

          <p className="mt-2 font-plex text-sm leading-relaxed text-white/75">
            May Allah accept our efforts and make them beneficial to others.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Volunteer;
