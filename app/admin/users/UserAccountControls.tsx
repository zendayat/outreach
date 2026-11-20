"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { deleteUserAccount, manageUserAccount } from "./actions";
import { reviewAdminApplication } from "../applications/actions";

type AccountAction = "approve_student" | "block" | "unblock";
type ReviewAction = "approve_admin" | "reject_admin";
type ConfirmationAction = AccountAction | ReviewAction | "delete";

type Props = {
  userId: string;
  userRole: string | null;
  viewerRole: string;
  studentStatus: string | null;
  adminApplicationStatus?: string | null;
  accountStatus: string | null | undefined;
  isMock: boolean;
};

export default function UserAccountControls({
  userId,
  userRole,
  viewerRole,
  studentStatus,
  adminApplicationStatus = null,
  accountStatus,
  isMock,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [modalAction, setModalAction] = useState<ConfirmationAction | null>(
    null,
  );
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const deleteInputRef = useRef<HTMLInputElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  const isSuperadmin = viewerRole === "superadmin";
  const isStudent = userRole === "student";
  const isAdmin = userRole === "admin";
  const isBlocked = accountStatus === "blocked";
  const hasAdminApplication = adminApplicationStatus !== null;
  const isPendingAdminApplicant = adminApplicationStatus === "pending";

  // An older admin applicant may still have role="student".
  // Treat every admin application as an administrator-level account.
  const canManage =
    (isStudent && !hasAdminApplication) ||
    (isSuperadmin && (isAdmin || hasAdminApplication));

  const canDelete = isSuperadmin && (isStudent || isAdmin);

  const actions: ConfirmationAction[] = [];

  if (canManage) {
    if (
      isStudent &&
      !hasAdminApplication &&
      studentStatus === "pending" &&
      !isBlocked
    ) {
      actions.push("approve_student");
    }

    if (accountStatus === "active") {
      actions.push("block");
    } else if (isBlocked) {
      actions.push("unblock");
    }
  }

  if (isSuperadmin && isPendingAdminApplicant && !isBlocked) {
    actions.unshift("approve_admin", "reject_admin");
  }

  if (canDelete) {
    actions.push("delete");
  }

  // Close the dropdown when clicking outside it.
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Focus management for the confirmation modal.
  useEffect(() => {
    if (!modalAction) return;

    if (modalAction === "delete") {
      deleteInputRef.current?.focus();
    } else {
      confirmButtonRef.current?.focus();
    }

    const handleModalKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();

        if (!isPending) {
          setModalAction(null);
          setDeleteConfirmation("");
        }

        return;
      }

      if (event.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusable = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled])",
        ),
      );

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleModalKeydown);

    return () => {
      document.removeEventListener("keydown", handleModalKeydown);
    };
  }, [modalAction, isPending]);

  const actionLabel = (action: ConfirmationAction) => {
    switch (action) {
      case "approve_student":
        return "Approve student";
      case "approve_admin":
        return "Approve admin";
      case "reject_admin":
        return "Reject admin";
      case "block":
        return "Block account";
      case "unblock":
        return "Unblock account";
      case "delete":
        return "Delete account";
    }
  };

  const actionDescription = (action: ConfirmationAction) => {
    switch (action) {
      case "approve_student":
        return "Approve this student's account? Their student approval status will be updated.";
      case "approve_admin":
        return "Approve this administrator application? The applicant will gain ordinary administrator permissions.";
      case "reject_admin":
        return "Reject this administrator application? The applicant will not receive administrator permissions.";
      case "block":
        return "Block this account? The user will lose access until the account is unblocked.";
      case "unblock":
        return "Restore access to this account?";
      case "delete":
        return "This permanently deletes the account and its authentication record. This action cannot be undone. Accounts that still own posts cannot be deleted.";
    }
  };

  const openConfirmation = (action: ConfirmationAction) => {
    if (isMock || isPending) return;

    setIsOpen(false);
    setMessage("");
    setIsError(false);
    setDeleteConfirmation("");
    setModalAction(action);
  };

  const closeModal = () => {
    if (isPending) return;

    setModalAction(null);
    setDeleteConfirmation("");
    toggleRef.current?.focus();
  };

  const confirmAction = () => {
    if (!modalAction || isPending || isMock) return;

    if (modalAction === "delete" && deleteConfirmation !== "DELETE") {
      return;
    }

    const action = modalAction;

    startTransition(async () => {
      try {
        const result =
          action === "delete"
            ? await deleteUserAccount(userId)
            : action === "approve_admin" || action === "reject_admin"
              ? await reviewAdminApplication(userId, action)
              : await manageUserAccount(userId, action);

        setMessage(result.message);
        setIsError(!result.success);

        if (result.success) {
          setModalAction(null);
          setDeleteConfirmation("");
          router.refresh();
        }
      } catch {
        setMessage(
          "An unexpected error occurred. Check the account status before retrying.",
        );
        setIsError(true);
      }
    });
  };

  // No controls for superadmin accounts or unauthorized viewers.
  if (!actions.length) {
    return null;
  }

  return (
    <>
      <div className="mt-4 border-t border-white/[0.08] pt-4">
        <div ref={dropdownRef} className="relative inline-block">
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls={`manage-actions-${userId}`}
            disabled={isPending || isMock}
            onClick={() => setIsOpen((previous) => !previous)}
            title={
              isMock
                ? "Account management is disabled in mock mode."
                : undefined
            }
            className="inline-flex items-center gap-3 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isPending
              ? "Processing..."
              : isMock
                ? "Unavailable in mock mode"
                : "Manage account"}

            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {isOpen && (
            <div
              id={`manage-actions-${userId}`}
              className="absolute left-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-white/15 bg-[#0b203d] p-1.5 shadow-2xl"
            >
              {actions.map((action) => (
                <button
                  key={action}
                  type="button"
                  onClick={() => openConfirmation(action)}
                  className={`block w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                    action === "delete"
                      ? "text-red-300 hover:bg-red-400/10"
                      : action === "block" || action === "reject_admin"
                        ? "text-orange-300 hover:bg-orange-400/10"
                        : "text-cyan-300 hover:bg-cyan-400/10"
                  } ${
                    action === "delete" ? "mt-1 border-t border-white/10" : ""
                  }`}
                >
                  {actionLabel(action)}
                </button>
              ))}
            </div>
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

      {modalAction &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020b19]/85 px-4 py-8 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <div
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`confirm-title-${userId}`}
              aria-describedby={`confirm-description-${userId}`}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1e38] p-6 text-white shadow-2xl sm:p-8"
            >
              <div
                aria-hidden="true"
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border text-xl ${
                  modalAction === "delete"
                    ? "border-red-400/20 bg-red-400/10 text-red-300"
                    : "border-orange-400/20 bg-orange-400/10 text-orange-300"
                }`}
              >
                {modalAction === "delete" ? "!" : "?"}
              </div>

              <h2
                id={`confirm-title-${userId}`}
                className="text-xl font-bold tracking-tight"
              >
                {actionLabel(modalAction)}
              </h2>

              <p
                id={`confirm-description-${userId}`}
                className="mt-3 text-sm leading-6 text-slate-400"
              >
                {actionDescription(modalAction)}
              </p>

              {modalAction === "delete" && (
                <div className="mt-6">
                  <label
                    htmlFor={`delete-confirmation-${userId}`}
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Type <span className="font-bold text-red-300">DELETE</span>{" "}
                    to confirm
                  </label>

                  <input
                    ref={deleteInputRef}
                    id={`delete-confirmation-${userId}`}
                    type="text"
                    value={deleteConfirmation}
                    onChange={(event) =>
                      setDeleteConfirmation(event.target.value)
                    }
                    disabled={isPending}
                    autoComplete="off"
                    placeholder="DELETE"
                    className="w-full rounded-lg border border-white/15 bg-[#07172e] px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400"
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
                    (modalAction === "delete" &&
                      deleteConfirmation !== "DELETE")
                  }
                  className={`rounded-lg border px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    modalAction === "delete"
                      ? "border-red-400/30 bg-red-500/20 text-red-200 hover:bg-red-500/30"
                      : modalAction === "block" ||
                          modalAction === "reject_admin"
                        ? "border-orange-400/30 bg-orange-400/20 text-orange-200 hover:bg-orange-400/30"
                        : "border-cyan-400/30 bg-cyan-400/20 text-cyan-200 hover:bg-cyan-400/30"
                  }`}
                >
                  {isPending
                    ? "Processing..."
                    : `Confirm ${actionLabel(modalAction).toLowerCase()}`}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
