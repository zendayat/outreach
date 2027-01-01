"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  MdCheckBoxOutlineBlank,
  MdCheckBox,
  MdClose,
  MdPlayCircleOutline,
  MdFavoriteBorder,
  MdArrowForward,
  MdMic,
} from "react-icons/md";

type ModalStep = "closed" | "shahada" | "welcome";

type TurnstileClient = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

function turnstileClient(): TurnstileClient | undefined {
  return (window as Window & { turnstile?: TurnstileClient }).turnstile;
}

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const AUDIO_MIME_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/aac",
]);
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

const fieldStyle =
  "mt-2 w-full rounded-md border border-white/20 bg-[#07172e] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 placeholder:text-slate-500";

const TakeTheStep = () => {
  const [believesInAllah, setBelievesInAllah] = useState(false);
  const [believesInMessengers, setBelievesInMessengers] = useState(false);
  const [modalStep, setModalStep] = useState<ModalStep>("closed");
  const modalRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState("");
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string | null>(null);
  const [recordedAudio, setRecordedAudio] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioError, setAudioError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const discardRecordingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetTurnstile() {
    setTurnstileToken("");
    if (turnstileWidgetRef.current) {
      turnstileClient()?.reset(turnstileWidgetRef.current);
    }
  }

  function releaseMicrophone() {
    recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
    recordingStreamRef.current = null;
  }

  function stopRecording(discard = false) {
    discardRecordingRef.current = discard;
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    } else {
      releaseMicrophone();
    }
    setIsRecording(false);
  }

  async function startRecording() {
    setAudioError("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setAudioError(
        "Microphone recording is not supported here. You can attach an audio file instead.",
      );
      return;
    }
    const mimeType = ["audio/webm", "audio/mp4", "audio/ogg"].find((type) =>
      MediaRecorder.isTypeSupported(type),
    );
    if (!mimeType) {
      setAudioError(
        "This browser's recording format is unsupported. Please attach an audio file instead.",
      );
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setAudioError(
        "Microphone access was denied or unavailable. You can still attach an audio file.",
      );
      return;
    }
    recordingStreamRef.current = stream;
    discardRecordingRef.current = false;
    setRecordedAudio(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    try {
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      let accumulatedBytes = 0;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          accumulatedBytes += event.data.size;
          if (
            accumulatedBytes > MAX_AUDIO_BYTES &&
            recorder.state === "recording"
          ) {
            setAudioError(
              "Recording reached the 10 MB limit. Please record a shorter message.",
            );
            stopRecording(true);
          }
        }
      };
      recorder.onstop = () => {
        releaseMicrophone();
        setIsRecording(false);
        if (discardRecordingRef.current) return;
        const type = recorder.mimeType.split(";")[0].toLowerCase();
        const blob = new Blob(chunks, { type });
        if (
          !blob.size ||
          blob.size > MAX_AUDIO_BYTES ||
          !AUDIO_MIME_TYPES.has(type)
        ) {
          setAudioError(
            "The recording could not be saved. Please try again or attach a file.",
          );
          return;
        }
        const extension =
          type === "audio/mp4" ? "m4a" : type === "audio/ogg" ? "ogg" : "webm";
        setRecordedAudio(
          new File([blob], `shahada-message.${extension}`, { type }),
        );
      };
      recorder.onerror = () => {
        discardRecordingRef.current = true;
        setAudioError(
          "Recording failed. Please try again or attach an audio file.",
        );
        releaseMicrophone();
        setIsRecording(false);
      };
      recorder.start(1000);
      setIsRecording(true);
    } catch {
      releaseMicrophone();
      setAudioError(
        "Unable to start recording. You can attach an audio file instead.",
      );
    }
  }

  useEffect(() => {
    if (modalStep !== "welcome" || !turnstileReady || !TURNSTILE_SITE_KEY)
      return;
    const turnstile = turnstileClient();
    const container = turnstileContainerRef.current;
    if (!turnstile || !container || turnstileWidgetRef.current) return;
    const widgetId = turnstile.render(container, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
    turnstileWidgetRef.current = widgetId;
    return () => {
      turnstile.remove(widgetId);
      turnstileWidgetRef.current = null;
      setTurnstileToken("");
    };
  }, [modalStep, turnstileReady]);

  useEffect(() => {
    if (modalStep !== "welcome") {
      discardRecordingRef.current = true;
      if (recorderRef.current?.state === "recording")
        recorderRef.current.stop();
      releaseMicrophone();
    }
    return () => {
      if (recorderRef.current?.state === "recording") {
        discardRecordingRef.current = true;
        recorderRef.current.stop();
      }
      releaseMicrophone();
    };
  }, [modalStep]);

  async function handleRevertRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || registrationSuccess) return;

    setRegistrationError("");
    const form = event.currentTarget;
    const fields = new FormData(form);
    const getText = (name: string) => String(fields.get(name) ?? "").trim();

    const fullName = getText("full_name");
    const email = getText("email").toLowerCase();
    const phone = getText("phone");
    const location = getText("location");
    const nationality = getText("nationality");
    const gender = getText("gender");
    const dateOfBirth = getText("date_of_birth");
    const password = String(fields.get("password") ?? "");
    const confirmPassword = String(fields.get("confirm_password") ?? "");
    const notes = getText("notes");

    if (
      !fullName ||
      !email ||
      !phone ||
      !location ||
      !nationality ||
      !gender ||
      !dateOfBirth
    ) {
      setRegistrationError("Please complete all required details.");
      return;
    }
    if (password.length < 8) {
      setRegistrationError("Your password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setRegistrationError("The passwords do not match.");
      return;
    }
    if (notes.length > 3000) {
      setRegistrationError("Please keep your message within 3,000 characters.");
      return;
    }
    if (fields.get("privacy_consent") !== "on") {
      setRegistrationError(
        "Please read and accept the privacy consent to proceed.",
      );
      return;
    }

    if (isRecording) {
      setRegistrationError(
        "Please stop recording before submitting your registration.",
      );
      return;
    }
    const selectedAudio =
      recordedAudio ||
      (fields.get("audio") instanceof File &&
      (fields.get("audio") as File).size > 0
        ? (fields.get("audio") as File)
        : null);
    if (selectedAudio) {
      const mime = selectedAudio.type.split(";")[0].toLowerCase();
      if (selectedAudio.size > MAX_AUDIO_BYTES || !AUDIO_MIME_TYPES.has(mime)) {
        setRegistrationError("Please use a supported audio file under 10 MB.");
        return;
      }
      fields.set("audio", selectedAudio);
    }
    if (!TURNSTILE_SITE_KEY || !turnstileToken) {
      setRegistrationError(
        "Please complete the security check before registering.",
      );
      return;
    }
    fields.set("turnstile_token", turnstileToken);

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/shahada/register", {
        method: "POST",
        body: fields,
      });
      const result: {
        registered?: boolean;
        audioSaved?: boolean;
        message?: string;
        error?: string;
      } = await response.json();
      if (!response.ok || !result.registered) {
        setRegistrationError(
          result.error ||
            "Registration couldn't be completed. Please try again.",
        );
        resetTurnstile();
        return;
      }
      form.reset();
      setRecordedAudio(null);
      setRegistrationSuccess(
        result.message ||
          (selectedAudio && result.audioSaved
            ? "Your registration and private voice message have been received. Please check your email for verification instructions if required. Your student account will still need approval before you can sign in."
            : "Your registration request has been received. Please check your email for verification instructions if required. Your student account will still need approval before you can sign in."),
      );
    } catch {
      setRegistrationError(
        "Unable to reach the registration service. Please check your connection before trying again. If you already submitted, contact IICK rather than creating another account.",
      );
      resetTurnstile();
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (modalStep === "closed") return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) setModalStep("closed");
    };
    document.addEventListener("keydown", handleEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [modalStep, isSubmitting]);

  const questionStyle =
    "relative flex w-full md:w-[70vw] items-center justify-center gap-3 rounded-sm border-2 py-4 px-5 md:px-12 font-plex font-bold transition-all duration-300";
  const acceptedStyle = "border-emerald-400 bg-emerald-500/15 text-emerald-300";
  const pendingStyle =
    "border-cyan-400 bg-[#0b0257]/90 text-orange-400 hover:bg-cyan-400/10";

  return (
    <section
      id="take-the-step"
      className="relative flex min-h-screen w-full flex-col items-center overflow-hidden py-8"
    >
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setTurnstileReady(true)}
      />
      <div className="relative z-20 mt-9 w-full">
        <div className="mx-auto mt-10 flex w-[90vw] flex-col items-center text-center text-white">
          <div className="heading w-full pb-[5vh] text-center">
            <div className="mx-auto w-fit border-2 border-cyan-400 px-2 py-1">
              <span className="font-plex font-bold text-orange-400">
                BELIEVE IN THE TRUTH
              </span>
            </div>
            <div className="mt-1">
              <span className="font-plex text-[3rem] font-extrabold text-cyan-300 [-webkit-text-stroke:1px_cyan]">
                TAKE
              </span>
              <span className="font-aref text-[3rem] font-extrabold text-orange-500">
                {" "}
                THE STEP
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col items-center">
            <button
              type="button"
              aria-pressed={believesInAllah}
              onClick={() => setBelievesInAllah(true)}
              className={`${questionStyle} ${believesInAllah ? acceptedStyle : pendingStyle} z-10`}
            >
              <span className="text-left">
                DO YOU BELIEVE IN ALLAH, THE ONE TRUE GOD, CREATOR OF ALL AND
                THE DESERVING OF WORSHIP — AND REJECT ALL OTHERS WORSHIPPED
                BESIDES HIM?
              </span>
              {believesInAllah ? (
                <MdCheckBox className="shrink-0 text-2xl text-emerald-400" />
              ) : (
                <MdCheckBoxOutlineBlank className="shrink-0 text-2xl text-orange-400" />
              )}
            </button>

            {believesInAllah && (
              <button
                type="button"
                aria-pressed={believesInMessengers}
                onClick={() => setBelievesInMessengers(true)}
                className={`${questionStyle} ${believesInMessengers ? acceptedStyle : pendingStyle} z-20 -mt-3`}
              >
                <span className="text-left">
                  DO YOU BELIEVE IN MUHAMMAD, PEACE BE UPON HIM, AS THE FINAL
                  MESSENGER OF GOD — AND BELIEVE IN ALL THE MESSENGERS SENT BY
                  GOD BEFORE HIM?
                </span>
                {believesInMessengers ? (
                  <MdCheckBox className="shrink-0 text-2xl text-emerald-400" />
                ) : (
                  <MdCheckBoxOutlineBlank className="shrink-0 text-2xl text-orange-400" />
                )}
              </button>
            )}

            {believesInAllah && believesInMessengers && (
              <button
                type="button"
                onClick={() => setModalStep("shahada")}
                className="relative z-30 -mt-1 flex w-fit flex-col items-center justify-center gap-1 border-2 border-white bg-orange-400 px-6 py-4 font-['Plex_Sans',sans-serif] font-bold text-[#0b0257] shadow-lg transition-all duration-300 hover:scale-[1.03] hover:bg-orange-300 active:scale-95 md:px-12"
              >
                <span>SAY THE SHAHADA AND BE A MUSLIM</span>
                <span className="flex items-center gap-1 text-sm font-semibold">
                  <MdPlayCircleOutline className="text-xl" />
                  WATCH HOW TO
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {modalStep !== "closed" && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting)
              setModalStep("closed");
          }}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shahada-modal-title"
            className="relative max-h-[94dvh] w-full max-w-4xl overflow-y-auto rounded-xl border border-cyan-400/60 bg-[#0b1732] shadow-2xl outline-none"
          >
            <button
              type="button"
              aria-label="Close window"
              onClick={() => setModalStep("closed")}
              disabled={isSubmitting}
              className="sticky right-4 top-4 z-20 ml-auto mr-4 mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-white bg-orange-400 text-[#07172e] transition hover:bg-orange-300"
            >
              <MdClose className="text-2xl" />
            </button>

            {modalStep === "shahada" ? (
              <div className="px-5 pb-8 sm:px-10">
                <p className="font-plex text-xs font-bold uppercase tracking-[0.22em] text-orange-400">
                  Your next step
                </p>
                <h2
                  id="shahada-modal-title"
                  className="mt-2 font-plex text-3xl font-extrabold text-cyan-300"
                >
                  TAKE THE SHAHADA
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                  Watch this guide to learn how to pronounce and say the
                  Shahada. Take your time, listen carefully, and follow along.
                </p>
                <video
                  className="mt-6 aspect-video w-full rounded-lg bg-black"
                  controls
                  playsInline
                  preload="metadata"
                >
                  <source
                    src="/videos/how-to-say-shahada.mp4"
                    type="video/mp4"
                  />
                  Your browser does not support video playback.
                </video>
                <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-200">
                  When you have completed your Shahada, select{" "}
                  <strong>Done</strong> to continue. If you need more time, you
                  can replay the video.
                </div>
                <button
                  type="button"
                  onClick={() => setModalStep("welcome")}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-white bg-orange-400 px-5 py-4 font-plex font-extrabold text-[#07172e] transition hover:bg-orange-300"
                >
                  DONE — CONTINUE <MdArrowForward className="text-xl" />
                </button>
              </div>
            ) : (
              <div className="px-5 pb-10 sm:px-10">
                <div className="relative overflow-hidden rounded-xl border border-emerald-300/25 bg-gradient-to-br from-emerald-400/10 via-cyan-400/10 to-orange-400/10 px-5 py-9 text-center sm:px-9">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-400/10 text-4xl text-emerald-300">
                    <MdFavoriteBorder />
                  </div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.24em] text-orange-300">
                    Alhamdulillah
                  </p>
                  <h2
                    id="shahada-modal-title"
                    className="mt-2 font-plex text-3xl font-extrabold text-cyan-200 sm:text-5xl"
                  >
                    WELCOME TO ISLAM
                  </h2>
                  <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-white/90">
                    You are our brother or sister now, and you are not alone. We
                    are honored to support you on this journey.
                  </p>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-300">
                    An IICK administrator will be in touch after you share your
                    contact details below. Until then, know that you are welcome
                    here.
                  </p>
                </div>

                <div className="mt-8">
                  <h3 className="font-plex text-xl font-bold text-cyan-300">
                    A special message for you
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    A warm welcome from the Islamic Information Centre Kenya.
                  </p>
                  {/* Add the organization's actual welcome video under public/videos. */}
                  <video
                    className="mt-4 aspect-video w-full rounded-lg bg-black"
                    controls
                    playsInline
                    preload="metadata"
                  >
                    <source
                      src="/videos/welcome-to-islam.mp4"
                      type="video/mp4"
                    />
                    Your browser does not support video playback.
                  </video>
                </div>

                <div className="mt-9 border-t border-white/15 pt-8">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-400">
                    Stay connected
                  </p>
                  <h3 className="mt-2 font-plex text-2xl font-bold text-cyan-200">
                    Let us walk beside you
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    Share your details so we can reach out and help you better.
                    You are our brother or sister now, and supporting you is our
                    responsibility.
                  </p>

                  {registrationSuccess ? (
                    <div
                      role="status"
                      className="mt-7 rounded-xl border border-emerald-300/40 bg-emerald-400/10 p-6 text-center"
                    >
                      <MdCheckBox className="mx-auto text-5xl text-emerald-300" />
                      <h4 className="mt-3 font-plex text-2xl font-bold text-cyan-200">
                        Your details have been received
                      </h4>
                      <p className="mt-3 text-sm leading-7 text-slate-200">
                        {registrationSuccess}
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-300">
                        Welcome to the IICK family. Our team will be in touch
                        using the contact details you shared.
                      </p>
                      <button
                        type="button"
                        onClick={() => setModalStep("closed")}
                        className="mt-6 rounded-lg bg-orange-400 px-6 py-3 font-bold text-[#07172e] hover:bg-orange-300"
                      >
                        FINISH
                      </button>
                    </div>
                  ) : (
                    <form
                      className="mt-7 grid gap-5 sm:grid-cols-2"
                      onSubmit={handleRevertRegistration}
                    >
                      <label className="text-sm font-semibold text-slate-200 sm:col-span-2">
                        Full name <span className="text-orange-300">*</span>
                        <input
                          name="full_name"
                          autoComplete="name"
                          required
                          className={fieldStyle}
                          placeholder="Your full name"
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Email address <span className="text-orange-300">*</span>
                        <input
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          className={fieldStyle}
                          placeholder="you@example.com"
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Phone number <span className="text-orange-300">*</span>
                        <input
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          className={fieldStyle}
                          placeholder="e.g. +254 7..."
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Locality / location{" "}
                        <span className="text-orange-300">*</span>
                        <input
                          name="location"
                          autoComplete="address-level2"
                          required
                          className={fieldStyle}
                          placeholder="Town, area or county"
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Nationality <span className="text-orange-300">*</span>
                        <input
                          name="nationality"
                          autoComplete="country-name"
                          required
                          className={fieldStyle}
                          placeholder="e.g. Kenyan"
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Gender <span className="text-orange-300">*</span>
                        <select
                          name="gender"
                          required
                          defaultValue=""
                          className={fieldStyle}
                        >
                          <option value="" disabled>
                            Select gender
                          </option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="prefer-not-to-say">
                            Prefer not to say
                          </option>
                        </select>
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Date of birth <span className="text-orange-300">*</span>
                        <input
                          name="date_of_birth"
                          type="date"
                          autoComplete="bday"
                          required
                          max={new Date().toISOString().split("T")[0]}
                          className={`${fieldStyle} [color-scheme:dark]`}
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Create password{" "}
                        <span className="text-orange-300">*</span>
                        <input
                          name="password"
                          type="password"
                          minLength={8}
                          autoComplete="new-password"
                          required
                          className={fieldStyle}
                          placeholder="At least 8 characters"
                        />
                      </label>
                      <label className="text-sm font-semibold text-slate-200">
                        Confirm password{" "}
                        <span className="text-orange-300">*</span>
                        <input
                          name="confirm_password"
                          type="password"
                          minLength={8}
                          autoComplete="new-password"
                          required
                          className={fieldStyle}
                          placeholder="Repeat your password"
                        />
                      </label>
                      <div className="sm:col-span-2">
                        <label
                          className="text-sm font-semibold text-slate-200"
                          htmlFor="revert-notes"
                        >
                          Is there anything important you would like us to know?
                        </label>
                        <p className="mt-1 text-xs leading-6 text-slate-400">
                          You can share questions, worries or the kind of
                          support you need. Optional and private to our
                          authorized team.
                        </p>
                        <textarea
                          id="revert-notes"
                          name="notes"
                          rows={4}
                          maxLength={3000}
                          className={`${fieldStyle} resize-y`}
                          placeholder="Tell us anything you'd like our team to know..."
                        />
                      </div>
                      <div className="block rounded-lg border border-cyan-400/20 bg-cyan-400/[0.04] p-4 sm:col-span-2">
                        <span className="flex items-center gap-2 text-sm font-bold text-cyan-200">
                          <MdMic className="text-xl" /> Optional private voice
                          message
                        </span>
                        <p className="mt-1 text-xs leading-6 text-slate-400">
                          Record a message or attach an existing audio file
                          (maximum 10 MB). Only authorized IICK administrators
                          can access your recording.
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          {isRecording ? (
                            <button
                              type="button"
                              onClick={() => stopRecording()}
                              className="rounded-md bg-orange-400 px-4 py-2 text-sm font-bold text-[#07172e]"
                            >
                              Stop recording
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={startRecording}
                              disabled={isSubmitting}
                              className="rounded-md bg-orange-400 px-4 py-2 text-sm font-bold text-[#07172e] disabled:opacity-50"
                            >
                              Record with microphone
                            </button>
                          )}
                          {isRecording && (
                            <span
                              role="status"
                              className="text-sm text-orange-300"
                            >
                              Recording...
                            </span>
                          )}
                          {recordedAudio && !isRecording && (
                            <span className="text-xs text-emerald-300">
                              Recording ready (
                              {(recordedAudio.size / 1024 / 1024).toFixed(2)}{" "}
                              MB)
                            </span>
                          )}
                          {recordedAudio && !isRecording && (
                            <button
                              type="button"
                              onClick={() => setRecordedAudio(null)}
                              className="text-xs text-orange-300 underline"
                            >
                              Discard recording
                            </button>
                          )}
                        </div>
                        <label
                          htmlFor="revert-audio-file"
                          className="mt-4 block text-xs text-slate-300"
                        >
                          Or attach an audio file
                        </label>
                        <input
                          ref={fileInputRef}
                          id="revert-audio-file"
                          name="audio"
                          disabled={isSubmitting || isRecording}
                          type="file"
                          accept="audio/webm,audio/mp4,audio/mpeg,audio/ogg,audio/wav,audio/x-wav,audio/aac,.m4a,.mp3,.wav,.ogg,.webm,.aac"
                          onChange={(event) => {
                            if (event.target.files?.length)
                              setRecordedAudio(null);
                            setAudioError("");
                          }}
                          className="mt-2 block w-full text-xs text-slate-200 file:mr-3 file:rounded-md file:border-0 file:bg-orange-400 file:px-4 file:py-2 file:font-bold file:text-[#07172e]"
                        />
                        {audioError && (
                          <p
                            role="alert"
                            className="mt-2 text-xs text-orange-300"
                          >
                            {audioError}
                          </p>
                        )}
                      </div>
                      <label className="flex items-start gap-3 text-xs leading-6 text-slate-300 sm:col-span-2">
                        <input
                          name="privacy_consent"
                          type="checkbox"
                          required
                          className="mt-1 accent-cyan-400"
                        />
                        <span>
                          I agree that IICK may use my details and optional
                          message to contact me and provide support. I have read
                          the{" "}
                          <Link
                            href="/privacy"
                            className="font-semibold text-orange-300 underline underline-offset-2"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                      <div className="sm:col-span-2">
                        <p className="mb-2 text-xs text-slate-300">
                          Security verification
                        </p>
                        <div
                          ref={turnstileContainerRef}
                          className="mb-4 min-h-[65px]"
                        />
                        {registrationError && (
                          <p
                            role="alert"
                            className="mb-3 rounded-lg border border-orange-400/30 bg-orange-400/10 p-3 text-sm text-orange-200"
                          >
                            {registrationError}
                          </p>
                        )}
                        <button
                          disabled={
                            isSubmitting || isRecording || !turnstileToken
                          }
                          type="submit"
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white bg-orange-400 px-5 py-4 font-plex font-extrabold text-[#07172e] transition hover:bg-orange-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSubmitting
                            ? "SENDING REGISTRATION..."
                            : "COMPLETE REGISTRATION"}{" "}
                          <MdArrowForward className="text-xl" />
                        </button>
                        <p className="mt-3 text-center text-xs leading-6 text-slate-400">
                          Your account will be a student account pending
                          approval. No administrator role is available here.
                        </p>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default TakeTheStep;
