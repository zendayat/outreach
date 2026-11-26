import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const BUCKET = "revert-voice-messages";
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_AUDIO_BYTES + 1024 * 1024;
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/aac",
]);

function json(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function value(form: FormData, key: string): string {
  const raw = form.get(key);
  return typeof raw === "string" ? raw.trim() : "";
}

function matchesAudioHeader(type: string, bytes: Uint8Array): boolean {
  const starts = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);

  switch (type) {
    case "audio/webm":
      return starts(0x1a, 0x45, 0xdf, 0xa3);
    case "audio/mp4":
      return (
        bytes.length >= 8 &&
        String.fromCharCode(...bytes.slice(4, 8)) === "ftyp"
      );
    case "audio/ogg":
      return starts(0x4f, 0x67, 0x67, 0x53);
    case "audio/wav":
    case "audio/x-wav":
      return (
        starts(0x52, 0x49, 0x46, 0x46) &&
        String.fromCharCode(...bytes.slice(8, 12)) === "WAVE"
      );
    case "audio/mpeg":
      return (
        starts(0x49, 0x44, 0x33) ||
        (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
      );
    case "audio/aac":
      return bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0;
    default:
      return false;
  }
}

async function verifyTurnstile(token: string, secret: string) {
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return false;
    const result: { success?: boolean; hostname?: string } =
      await response.json();
    const allowedHostnames = process.env.SHAHADA_ALLOWED_HOSTNAMES?.split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean);
    return (
      result.success === true &&
      !!allowedHostnames?.length &&
      !!result.hostname &&
      allowedHostnames.includes(result.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  // Fail closed until bot verification has been configured and the form updated.
  const secret = process.env.SHAHADA_TURNSTILE_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (
    !secret ||
    !process.env.SHAHADA_ALLOWED_HOSTNAMES ||
    !supabaseUrl ||
    !publicKey ||
    !process.env.SUPABASE_SECRET_KEY
  ) {
    return json("Registration service is not configured yet.", 503);
  }

  const length = Number(request.headers.get("content-length") || "0");
  if (length > MAX_REQUEST_BYTES) {
    return json("Your upload is too large (10 MB maximum audio).", 413);
  }
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) {
    return json("Expected a form submission.", 415);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json("Unable to read registration form.", 400);
  }

  const fullName = value(form, "full_name");
  const email = value(form, "email").toLowerCase();
  const phone = value(form, "phone");
  const location = value(form, "location");
  const nationality = value(form, "nationality");
  const gender = value(form, "gender");
  const dob = value(form, "date_of_birth");
  const password = form.get("password");
  const confirmPassword = form.get("confirm_password");
  const notes = value(form, "notes");
  const audioField = form.get("audio");
  const audio =
    audioField instanceof File && audioField.size > 0 ? audioField : null;

  if (
    !fullName ||
    fullName.length > 200 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    !phone ||
    phone.length > 50 ||
    !location ||
    location.length > 200 ||
    !nationality ||
    nationality.length > 100 ||
    !["male", "female", "prefer-not-to-say"].includes(gender) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
    !Number.isFinite(Date.parse(dob)) ||
    new Date(dob).getTime() > Date.now() ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128 ||
    password !== confirmPassword ||
    notes.length > 3000 ||
    value(form, "privacy_consent") !== "on"
  ) {
    return json("Please check your registration details and try again.", 400);
  }
  if (audioField !== null && !(audioField instanceof File)) {
    return json("Invalid audio attachment.", 400);
  }
  if (audio) {
    const mime = audio.type.split(";")[0].toLowerCase();
    if (!ALLOWED_AUDIO_TYPES.has(mime) || audio.size > MAX_AUDIO_BYTES) {
      return json("Please attach a supported audio file under 10 MB.", 400);
    }
    const header = new Uint8Array(await audio.slice(0, 32).arrayBuffer());
    if (!matchesAudioHeader(mime, header)) {
      return json("The audio file format could not be verified.", 400);
    }
  }

  if (!(await verifyTurnstile(value(form, "turnstile_token"), secret))) {
    return json("Security verification failed. Please try again.", 403);
  }

  try {
    // A fresh server-only nonce binds any audio to THIS signup, not a caller-supplied ID.
    const nonce = randomUUID();
    const client = createClient(supabaseUrl, publicKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          location,
          nationality,
          gender,
          date_of_birth: dob,
          account_type_requested: "student",
          registration_source: "shahada",
          revert_notes: notes,
          registration_nonce: nonce,
        },
      },
    });
    if (error || !data.user) {
      return json(
        "We could not complete your registration. Please check your details or contact IICK.",
        400,
      );
    }

    const admin = createAdminClient();
    const { data: authUser, error: userError } =
      await admin.auth.admin.getUserById(data.user.id);
    const verified =
      !userError &&
      authUser.user?.user_metadata?.registration_nonce === nonce &&
      authUser.user?.email?.toLowerCase() === email;

    // Supabase may return an obfuscated user for an email that already exists.
    // Never upload or update a revert record unless the server nonce matches.
    if (!verified) {
      return NextResponse.json({
        registered: true,
        audioSaved: false,
        message:
          "If your registration is eligible, please check your email for further instructions. If you already have an account, contact IICK for help.",
      });
    }

    const { data: revert, error: revertError } = await admin
      .from("new_reverts")
      .select("id, audio_path")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (revertError || !revert) {
      console.error(
        "Shahada registration has no linked revert record",
        revertError,
      );
      return NextResponse.json(
        {
          registered: true,
          audioSaved: false,
          message:
            "Your account registration was received, but we could not finish preparing your support request. Please contact IICK.",
        },
        { status: 201 },
      );
    }

    if (!audio) {
      return NextResponse.json(
        { registered: true, audioSaved: false },
        { status: 201 },
      );
    }

    const mime = audio.type.split(";")[0].toLowerCase();
    const extension: Record<string, string> = {
      "audio/webm": "webm",
      "audio/mp4": "m4a",
      "audio/mpeg": "mp3",
      "audio/ogg": "ogg",
      "audio/wav": "wav",
      "audio/x-wav": "wav",
      "audio/aac": "aac",
    };
    const path = `${data.user.id}/${randomUUID()}.${extension[mime]}`;
    const { error: uploadError } = await admin.storage
      .from(BUCKET)
      .upload(path, audio, {
        contentType: mime,
        upsert: false,
      });
    if (uploadError) {
      console.error("Unable to store revert audio", uploadError);
      return NextResponse.json(
        {
          registered: true,
          audioSaved: false,
          message:
            "Your registration was received, but your optional voice message could not be saved.",
        },
        { status: 201 },
      );
    }

    const { data: linked, error: updateError } = await admin
      .from("new_reverts")
      .update({ audio_path: path })
      .eq("id", revert.id)
      .eq("user_id", data.user.id)
      .is("audio_path", null)
      .select("id")
      .maybeSingle();

    if (updateError || !linked) {
      await admin.storage.from(BUCKET).remove([path]);
      console.error("Unable to link revert audio", updateError);
      return NextResponse.json(
        {
          registered: true,
          audioSaved: false,
          message:
            "Your registration was received, but your optional voice message could not be linked.",
        },
        { status: 201 },
      );
    }

    return NextResponse.json(
      { registered: true, audioSaved: true },
      { status: 201 },
    );
  } catch (error) {
    console.error("Shahada registration endpoint failed", error);
    return json(
      "We could not complete your registration. Please try again or contact IICK.",
      500,
    );
  }
}
