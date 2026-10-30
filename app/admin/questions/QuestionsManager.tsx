"use client";


import { useMemo, useState } from "react";
import type { MockQuestionDetail } from "@/lib/admin/mock-data";

type QuestionStatus = "pending" | "acknowledged" | "answered";

type Question = MockQuestionDetail & {
  acknowledgedAt: string | null;
  answeredAt: string | null;
};

type StatusFilter = "all" | QuestionStatus;

function getStatus(question: Question): QuestionStatus {
  if (question.answeredAt) return "answered";
  if (question.acknowledged) return "acknowledged";
  return "pending";
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const statusStyles: Record<QuestionStatus, string> = {
  pending: "border-orange-400/20 bg-orange-400/10 text-orange-300",
  acknowledged: "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
  answered: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
};

export default function QuestionsManager({
  initialQuestions,
}: {
  initialQuestions: MockQuestionDetail[];
}) {
  const [questions, setQuestions] = useState<Question[]>(() =>
    initialQuestions.map((question) => ({
      ...question,
      acknowledgedAt: question.acknowledged ? question.created_at : null,
      answeredAt: question.answer.trim() ? question.created_at : null,
    })),
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [pendingAcknowledgementId, setPendingAcknowledgementId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result = { all: questions.length, pending: 0, acknowledged: 0, answered: 0 };
    questions.forEach((question) => {
      result[getStatus(question)] += 1;
    });
    return result;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return questions.filter((question) => {
      if (showHistory !== (getStatus(question) === "answered")) return false;
      const matchesSearch = [
        question.full_name,
        question.email,
        question.subject,
        question.message,
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedSearch);

      return (
        matchesSearch &&
        (filter === "all" || getStatus(question) === filter)
      );
    });
  }, [questions, search, filter, showHistory]);

  const activeQuestion = questions.find((question) => question.id === activeId);

  function acknowledgeQuestion(id: string) {
    const question = questions.find((item) => item.id === id);
    if (!question || question.acknowledged) return;

    // Fix: Require explicit responsibility confirmation before acknowledging.
    setPendingAcknowledgementId(id);
  }

  // Fix: Allow reconsideration before a question is marked answered.
  function unacknowledgeQuestion(id: string) {
    const question = questions.find((item) => item.id === id);
    if (!question || !question.acknowledged || question.answeredAt) return;

    setQuestions((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, acknowledged: false, acknowledgedAt: null }
          : item,
      ),
    );

    setActiveId((current) => (current === id ? null : current));
    setNotice(
      `Acknowledgement withdrawn for ${question.full_name}. This is local development-only state; no message was sent.`,
    );
  }

  function confirmAcknowledgement() {
    const id = pendingAcknowledgementId;
    const question = questions.find((item) => item.id === id);
    if (!id || !question || question.acknowledged) {
      setPendingAcknowledgementId(null);
      return;
    }

    setQuestions((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              acknowledged: true,
              acknowledgedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    setPendingAcknowledgementId(null);
    setNotice(
      `Acknowledgement confirmed for ${question.full_name}. This is local development-only state; no message was sent.`,
    );
  }

  function saveAnswer(id: string) {
    const answer = (drafts[id] ?? "").trim();
    const question = questions.find((item) => item.id === id);

    if (!question?.acknowledged) {
      setNotice("Acknowledge this question before preparing an answer.");
      return;
    }

    if (!answer) {
      setNotice("Enter an answer before saving.");
      return;
    }

    setQuestions((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, answer }
          : item,
      ),
    );
    setDrafts((current) => ({ ...current, [id]: answer }));
    setNotice(
      "Answer saved in this page session only. It has not been sent or stored in the database.",
    );
  }

  return (
    <section aria-labelledby="questions-list-heading">
      <div className="mb-6 rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.045] p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-300">
              Development preview
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              These are fictional examples. Changes stay in this page session
              and are not sent or persisted.
            </p>
          </div>
          <span className="w-fit rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400">
            {questions.length} sample enquiries
          </span>
        </div>
      </div>

      {pendingAcknowledgementId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 px-5 py-8 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPendingAcknowledgementId(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="acknowledgement-title"
            className="w-full max-w-lg rounded-2xl border border-cyan-400/20 bg-[#07172e] p-6 shadow-2xl shadow-black/40 sm:p-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
              Administrator responsibility
            </p>
            <h2
              id="acknowledgement-title"
              className="mt-3 text-xl font-bold text-white sm:text-2xl"
            >
              Before you answer
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              May Allah increase you in knowledge.<br/>
              Please <b>make sure you only
              answer questions with knowledge.</b><br/>
              Alternatively, another
              administrator will take the question.
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingAcknowledgementId(null)}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAcknowledgement}
                className="rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-[#07172e] transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07172e]"
              >
                I UNDERSTAND AND TAKE RESPONSIBILITY
              </button>
            </div>
          </section>
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <p className="text-sm leading-6 text-cyan-100">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="w-fit shrink-0 text-xs font-semibold text-cyan-300 transition hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(
          [
            { key: "all", label: "All questions", value: counts.all },
            { key: "pending", label: "Awaiting acknowledgement", value: counts.pending },
            { key: "acknowledged", label: "Acknowledged", value: counts.acknowledged },
            { key: "answered", label: "Answered", value: counts.answered },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            aria-pressed={filter === item.key}
            className={`rounded-2xl border p-4 text-left transition ${
              filter === item.key
                ? "border-cyan-400/40 bg-cyan-400/[0.08]"
                : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]"
            }`}
          >
            <span className="block text-sm leading-5 text-slate-400">
              {item.label}
            </span>
            <span className="mt-2 block text-2xl font-semibold tracking-tight text-white">
              {item.value}
            </span>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.025] p-1">
          <button
            type="button"
            onClick={() => {
              setShowHistory(false);
              setFilter("all");
              setActiveId(null);
            }}
            aria-pressed={!showHistory}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              !showHistory
                ? "bg-cyan-400/15 text-cyan-200"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Active questions
          </button>
          <button
            type="button"
            onClick={() => {
              setShowHistory(true);
              setFilter("all");
              setActiveId(null);
            }}
            aria-pressed={showHistory}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              showHistory
                ? "bg-emerald-400/15 text-emerald-200"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Answered history ({counts.answered})
          </button>
        </div>
        <p className="text-xs text-slate-500">
          {showHistory
            ? "Confirmed answers are archived here for reference."
            : "Only questions awaiting completion appear here."}
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="questions-list-heading" className="text-xl font-semibold">
            Incoming enquiries
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Review the message, acknowledge receipt, then prepare a response.
          </p>
        </div>

        <div className="w-full sm:max-w-sm">
          <label
            htmlFor="question-search"
            className="text-sm font-medium text-slate-300"
          >
            Search questions
          </label>
          <input
            id="question-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, email, subject or message..."
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b203d] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10"
          />
        </div>
      </div>

      {filteredQuestions.length > 0 ? (
        <div className="space-y-4">
          {filteredQuestions.map((question) => {
            const status = getStatus(question);
            const isActive = activeId === question.id;

            return (
              <article
                key={question.id}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/15 sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[status]}`}
                      >
                        {status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Received {formatDate(question.created_at)}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {question.subject}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {question.full_name}
                      <span className="mx-2 text-slate-600">·</span>
                      <a
                        href={`mailto:${question.email}`}
                        className="break-all transition hover:text-cyan-300"
                      >
                        {question.email}
                      </a>
                    </p>
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                      {question.message}
                    </p>

                    {question.acknowledgedAt && (
                      <p className="mt-4 text-xs text-cyan-300/80">
                        Acknowledged {formatDate(question.acknowledgedAt)}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-56 lg:justify-end">
                    {!question.acknowledged ? (
                      <button
                        type="button"
                        onClick={() => acknowledgeQuestion(question.id)}
                        className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#07172e] transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07172e]"
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveId(isActive ? null : question.id);
                            setNotice("");
                          }}
                          className="rounded-xl border border-cyan-400/25 bg-cyan-400/[0.07] px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:border-cyan-400/50 hover:bg-cyan-400/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          {isActive
                            ? "Close answer"
                            : question.answer
                              ? "View / edit answer"
                              : "Answer question"}
                        </button>
                        {!question.answeredAt && (
                          <button
                            type="button"
                            onClick={() => unacknowledgeQuestion(question.id)}
                            className="rounded-xl border border-amber-400/25 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:border-amber-400/50 hover:bg-amber-400/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                          >
                            Unacknowledge
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {question.answer && !isActive && (
                  <div className="mt-5 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.04] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      Prepared answer · Not sent
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                      {question.answer}
                    </p>
                  </div>
                )}

                {isActive && question.acknowledged && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <label
                      htmlFor={`answer-${question.id}`}
                      className="text-sm font-semibold text-white"
                    >
                      Prepare your answer
                    </label>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      This draft is local only. Sending and email integration
                      are not configured.
                    </p>
                    <textarea
                      id={`answer-${question.id}`}
                      value={drafts[question.id] ?? question.answer}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [question.id]: event.target.value,
                        }))
                      }
                      rows={5}
                      placeholder="Write a considered response..."
                      className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-[#0b203d] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10"
                    />
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500">
                        {(
                          drafts[question.id] ?? question.answer
                        ).trim().length}{" "}
                        characters
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => saveAnswer(question.id)}
                          className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                        >
                          Save draft locally
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const answer = (drafts[question.id] ?? question.answer).trim();
                            if (!answer) {
                              setNotice("Save a non-empty answer before confirming it as answered.");
                              return;
                            }
                            setQuestions((current) =>
                              current.map((item) =>
                                item.id === question.id
                                  ? { ...item, answer, answeredAt: new Date().toISOString() }
                                  : item,
                              ),
                            );
                            setDrafts((current) => ({ ...current, [question.id]: answer }));
                            setActiveId(null);
                            setNotice("Question marked as answered and moved to answered history. This change is local to this page session.");
                          }}
                          className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#07172e] transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07172e]"
                        >
                          Confirm answered
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-14 text-center">
          <h3 className="text-lg font-semibold text-white">
            No matching questions
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            {showHistory
              ? "No answered questions match your search."
              : "Try another search term or choose a different status filter."}
          </p>
          {(search || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="mt-5 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-200"
            >
              Clear search and filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
