"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewAdminApplication } from "./actions";

type Props = {
  userId: string;
  isSuperadmin: boolean;
};

export default function ApplicationReviewControls({
  userId,
  isSuperadmin,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  if (!isSuperadmin) return null;

  const handleReview = (action: "approve_admin" | "reject_admin") => {
    const approved = action === "approve_admin";

    const confirmed = window.confirm(
      approved
        ? "Approve this administrator application? The applicant will receive administrator access."
        : "Reject this administrator application? The applicant will remain a student.",
    );

    if (!confirmed) return;

    setMessage("");
    setIsError(false);

    startTransition(async () => {
      const result = await reviewAdminApplication(userId, action);

      setMessage(result.message);
      setIsError(!result.success);

      if (result.success) {
        router.refresh();
      }
    });
  };

  return (
    <div className="mt-5 border-t border-white/[0.08] pt-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleReview("approve_admin")}
          className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Processing..." : "Approve"}
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => handleReview("reject_admin")}
          className="rounded-lg border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-xs font-semibold text-orange-300 transition hover:bg-orange-400/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reject
        </button>
      </div>

      {message && (
        <p
          role={isError ? "alert" : "status"}
          className={`mt-3 text-xs leading-5 ${
            isError ? "text-orange-300" : "text-cyan-300"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
