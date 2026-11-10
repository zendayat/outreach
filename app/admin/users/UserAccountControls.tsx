"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { manageUserAccount } from "./actions";

type Props = {
  userId: string;
  studentStatus: string | null;
  accountStatus: string | null | undefined;
  isMock: boolean;
};

export default function UserAccountControls({
  userId,
  studentStatus,
  accountStatus,
  isMock,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const action =
    accountStatus === "blocked"
      ? "unblock"
      : studentStatus === "pending"
        ? "approve_student"
        : "block";

  const label =
    action === "approve_student"
      ? "Approve student"
      : action === "block"
        ? "Block account"
        : "Unblock account";

  const handleAction = () => {
    const confirmation =
      action === "approve_student"
        ? "Approve this student's account?"
        : action === "block"
          ? "Block this account? The user will lose access until it is unblocked."
          : "Restore access to this account?";

    if (!window.confirm(confirmation)) return;

    setMessage("");
    setIsError(false);

    startTransition(async () => {
      const result = await manageUserAccount(userId, action);
      setMessage(result.message);
      setIsError(!result.success);

      if (result.success) {
        router.refresh();
      }
    });
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-4">
      <button
        type="button"
        disabled={isPending || isMock}
        onClick={handleAction}
        title={
          isMock
            ? "Account changes are unavailable in mock mode."
            : undefined
        }
        className={`rounded-lg border px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
          action === "block"
            ? "border-orange-400/30 bg-orange-400/10 text-orange-300 hover:bg-orange-400/20"
            : "border-cyan-400/30 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20"
        }`}
      >
        {isPending ? "Processing..." : isMock ? "Unavailable in mock mode" : label}
      </button>

      {message && (
        <p
          role={isError ? "alert" : "status"}
          className={`text-xs leading-5 ${
            isError ? "text-orange-300" : "text-cyan-300"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
