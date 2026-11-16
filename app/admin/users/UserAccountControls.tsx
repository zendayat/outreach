"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteUserAccount, manageUserAccount } from "./actions";

type AccountAction = "approve_student" | "block" | "unblock";
type ConfirmationAction = AccountAction | "delete";

type Props = {
  userId: string;
  studentStatus: string | null;
  accountStatus: string | null | undefined;
  isMock: boolean;
  userRole?: string;
  viewerRole?: string;
};

export default function UserAccountControls({
  userId,
  studentStatus,
  accountStatus,
  isMock,
  userRole = "student",
  viewerRole = "admin",
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<ConfirmationAction | null>(
    null,
  );
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const deleteInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const isSuperadmin = viewerRole === "superadmin";
  const isStudent = userRole === "student";
  const isAdmin = userRole === "admin";

  const canManage =
    userRole !== "superadmin" && (isStudent || (isAdmin && isSuperadmin));

  const canDelete = isSuperadmin && (isStudent || isAdmin);

  const isBlocked = accountStatus === "blocked";

  const availableActions: AccountAction[] = [];

  if (canManage) {
    if (isStudent && studentStatus === "pending" && !isBlocked) {
      availableActions.push("approve_student");
    }

    availableActions.push(isBlocked ? "unblock" : "block");
  }

  const getActionLabel = (action: ConfirmationAction) => {
    switch (action) {
      case "approve_student":
        return "Approve student";
      case "block":
        return "Block account";
      case "unblock":
        return "Unblock account";
      case "delete":
        return "Delete account";
    }
  };

  const getActionDescription = (action: ConfirmationAction) => {
    switch (action) {
      case "approve_student":
        return "Approve this student's account? This will update their student approval status.";
      case "block":
        return "Block this account? The user will lose access until the account is unblocked.";
      case "unblock":
        return "Restore access to this account?";
      case "delete":
        return "This permanently deletes the account and its associated authentication record. This action cannot be undone. Accounts that own posts cannot be deleted.";
    }
  };

  useEffect(() => {
    if (!pendingAction) return;

    if (pendingAction === "delete") {
      deleteInputRef.current?.focus();
    } else {
      confirmButtonRef.current?.focus();
    }

    return () => {
      triggerRef.current?.focus();
    };
  }, [pendingAction]);

  const closeModal = () => {
    if (isPending) return;

    setPendingAction(null);
    setDeleteConfirmation("");
  };

  const openModal = (
    action: ConfirmationAction,
    trigger: HTMLButtonElement,
  ) => {
    if (isPending || isMock) return;

    triggerRef.current = trigger;
    setMessage("");
    setIsError(false);
    setDeleteConfirmation("");
    setPendingAction(action);
  };

  const confirmAction = () => {
    if (!pendingAction || isPending || isMock) return;

    if (pendingAction === "delete" && deleteConfirmation !== "DELETE") {
      return;
    }

    const action = pendingAction;

    startTransition(async () => {
      try {
        const result =
          action === "delete"
            ? await deleteUserAccount(userId)
            : await manageUserAccount(userId, action);

        setMessage(result.message);
        setIsError(!result.success);

        if (result.success) {
          setPendingAction(null);
          setDeleteConfirmation("");
          router.refresh();
        }
      } catch {
        setIsError(true);
        setMessage("Something went wrong. Please try again.");
        setPendingAction(null);
      }
    });
  };

  if (!canManage && !canDelete) {
    return null;
  }

  return (
    <>
      <div className="mt-4 border-t border-white/[0.08] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          {availableActions.map((action) => (
            <button
              key={action}
              type="button"
              disabled={isPending || isMock}
              onClick={(event) => openModal(action, event.currentTarget)}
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
              {isPending ? "Processing..." : getActionLabel(action)}
            </button>
          ))}

          {canDelete && (
            <button
              type="button"
              disabled={isPending || isMock}
              onClick={(event) => openModal("delete", event.currentTarget)}
              title={
                isMock
                  ? "Account deletion is unavailable in mock mode."
                  : undefined
              }
              className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Delete account
            </button>
          )}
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

      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020b19]/85 px-4 py-8 backdrop-blur-sm"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-confirm-title"
            aria-describedby="account-confirm-description"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1e38] p-6 text-white shadow-2xl sm:p-8"
          >
            <div
              className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border text-xl ${
                pendingAction === "delete"
                  ? "border-red-400/20 bg-red-400/10 text-red-300"
                  : "border-orange-400/20 bg-orange-400/10 text-orange-300"
              }`}
              aria-hidden="true"
            >
              {pendingAction === "delete" ? "!" : "?"}
            </div>

            <h2
              id="account-confirm-title"
              className="text-xl font-bold tracking-tight"
            >
              {getActionLabel(pendingAction)}
            </h2>

            <p
              id="account-confirm-description"
              className="mt-3 text-sm leading-6 text-slate-400"
            >
              {getActionDescription(pendingAction)}
            </p>

            {pendingAction === "delete" && (
              <div className="mt-6">
                <label
                  htmlFor="delete-account-confirmation"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Type <span className="font-bold text-red-300">DELETE</span> to
                  confirm
                </label>

                <input
                  ref={deleteInputRef}
                  id="delete-account-confirmation"
                  type="text"
                  value={deleteConfirmation}
                  onChange={(event) =>
                    setDeleteConfirmation(event.target.value)
                  }
                  disabled={isPending}
                  autoComplete="off"
                  className="w-full rounded-lg border border-white/15 bg-[#07172e] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                  placeholder="DELETE"
                />
              </div>
            )}

            {message && isError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-orange-400/20 bg-orange-400/10 px-4 py-3 text-sm text-orange-200"
              >
                {message}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                disabled={isPending}
                className="rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                ref={confirmButtonRef}
                type="button"
                onClick={confirmAction}
                disabled={
                  isPending ||
                  (pendingAction === "delete" &&
                    deleteConfirmation !== "DELETE")
                }
                className={`rounded-lg border px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  pendingAction === "delete"
                    ? "border-red-400/30 bg-red-500/20 text-red-200 hover:bg-red-500/30"
                    : pendingAction === "block"
                      ? "border-orange-400/30 bg-orange-400/20 text-orange-200 hover:bg-orange-400/30"
                      : "border-cyan-400/30 bg-cyan-400/20 text-cyan-200 hover:bg-cyan-400/30"
                }`}
              >
                {isPending
                  ? "Processing..."
                  : `Confirm ${getActionLabel(pendingAction).toLowerCase()}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
