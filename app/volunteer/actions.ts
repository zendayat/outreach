"use server";

import { createClient } from "../../lib/supabase/server";

export type VolunteerApplicationInput = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  availableFrom: string;
  hasExperience: "Yes" | "No";
  experienceDetails: string;
  acceptedTerms: boolean;
};

export type VolunteerSubmissionResult = {
  success: boolean;
  message: string;
};

export async function submitVolunteerApplication(
  input: VolunteerApplicationInput,
): Promise<VolunteerSubmissionResult> {
  if (!input || typeof input !== "object") {
    return {
      success: false,
      message: "Invalid application details.",
    };
  }

  const fullName =
    typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const location =
    typeof input.location === "string" ? input.location.trim() : "";
  const availableFrom =
    typeof input.availableFrom === "string" ? input.availableFrom : "";
  const hasExperience = input.hasExperience;
  const acceptedTerms = input.acceptedTerms === true;
  const experienceDetails =
    typeof input.experienceDetails === "string"
      ? input.experienceDetails.trim()
      : "";

  if (
    !fullName ||
    !email ||
    !phone ||
    !location ||
    !availableFrom ||
    !experienceDetails ||
    !acceptedTerms
  ) {
    return {
      success: false,
      message: "Please complete all required fields.",
    };
  }

  if (fullName.length > 150 || email.length > 254 || phone.length > 40) {
    return {
      success: false,
      message: "One or more fields exceed the permitted length.",
    };
  }

  if (location.length > 150 || experienceDetails.length > 5000) {
    return {
      success: false,
      message: "One or more fields exceed the permitted length.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      success: false,
      message: "Please provide a valid email address.",
    };
  }

  if (hasExperience !== "Yes" && hasExperience !== "No") {
    return {
      success: false,
      message: "Please select your previous experience.",
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(availableFrom)) {
    return {
      success: false,
      message: "Please provide a valid availability date.",
    };
  }

  const parsedDate = new Date(`${availableFrom}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== availableFrom
  ) {
    return {
      success: false,
      message: "Please provide a valid availability date.",
    };
  }

  const experience = `${hasExperience} — ${experienceDetails}`;

  try {
    const supabase = await createClient();

    const { error } = await supabase.from("volunteers").insert({
      full_name: fullName,
      email,
      phone,
      location,
      available_from: availableFrom,
      experience,
      status: "pending",
    });

    if (error) {
      console.error("Volunteer application submission failed:", error.message);

      return {
        success: false,
        message:
          "We could not submit your application. Please try again shortly.",
      };
    }

    return {
      success: true,
      message:
        "Your volunteer application has been submitted successfully. Thank you for your interest in serving with IICK.",
    };
  } catch (error) {
    console.error("Volunteer application error:", error);

    return {
      success: false,
      message:
        "Something went wrong while submitting your application. Please try again.",
    };
  }
}
