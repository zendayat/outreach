"use client";

import { useState } from "react";
import {
  FaLongArrowAltRight,
  FaUser,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { MdEmail, MdVolunteerActivism } from "react-icons/md";

const IICK_EMAIL = "YOUR_IICK_EMAIL@example.com";

const Volunteer = () => {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = "application to volunteer";

    const body = `Assalamu alaikum,

I would like to apply to volunteer within your organization.

My name is ${name}.
My contact is ${contact}.
I am based in ${location}.
I ${experience === "yes" ? "have" : "don't have"} experience in Da'wah.

I look forward to hearing from you.

Jazakum Allahu khayran.`;

    const mailto = `mailto:${IICK_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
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
            experience in Da'wah or are just getting started, we'd love to hear
            from you.
          </p>
        </header>

        {/* Form panel */}
        <div className="w-full rounded-xl border-2 border-orange-500 bg-[#0b0257]/80 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:p-8">
          <div className="mb-7 border-b border-cyan-400/40 pb-5">
            <h2 className="font-plex text-2xl font-extrabold text-cyan-300">
              Let's get to know you
            </h2>

            <p className="mt-2 font-plex text-sm leading-relaxed text-white/70">
              Fill in the details below to express your interest in volunteering
              with IICK.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Name */}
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
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                className={inputStyle}
              />
            </div>

            {/* Contact */}
            <div>
              <label
                htmlFor="volunteer-contact"
                className="mb-2 flex items-center gap-2 font-plex text-sm font-bold text-orange-400"
              >
                <FaPhoneAlt />
                Contact details
              </label>

              <input
                id="volunteer-contact"
                type="text"
                autoComplete="tel"
                required
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="Phone number or WhatsApp contact"
                className={inputStyle}
              />

              <p className="mt-2 font-plex text-xs text-white/55">
                Include your country code if you're providing a phone number.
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
                type="text"
                autoComplete="address-level2"
                required
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Mombasa, Kenya"
                className={inputStyle}
              />
            </div>

            {/* Da'wah experience */}
            <fieldset>
              <legend className="mb-3 font-plex text-sm font-bold text-orange-400">
                Do you have experience in Da'wah?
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
                    name="experience"
                    value="yes"
                    required
                    checked={experience === "yes"}
                    onChange={(event) => setExperience(event.target.value)}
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
                    name="experience"
                    value="no"
                    required
                    checked={experience === "no"}
                    onChange={(event) => setExperience(event.target.value)}
                    className="accent-emerald-400"
                  />

                  <span className="font-plex font-semibold">
                    No, I'm willing to learn
                  </span>
                </label>
              </div>
            </fieldset>

            {/* Submit */}
            <button
              type="submit"
              className="group mt-2 flex w-full items-center justify-center gap-3 border-2 border-white bg-orange-400 px-5 py-4 font-['Plex_Sans',sans-serif] font-extrabold text-[#0b0257] transition-all duration-300 hover:border-cyan-200 hover:bg-orange-300 hover:shadow-[0_0_24px_rgba(251,146,60,0.2)] active:scale-[0.99]"
            >
              <span>SUBMIT VOLUNTEER APPLICATION</span>

              <FaLongArrowAltRight className="text-xl transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <p className="text-center font-plex text-xs leading-relaxed text-white/55">
              Your application will be prepared in your email application for
              you to send to IICK.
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
