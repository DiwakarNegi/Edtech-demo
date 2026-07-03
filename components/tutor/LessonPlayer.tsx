"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Card, StatusChip } from "@/components/ui/primitives";
import {
  DEMO_LESSON,
  PHASES,
  QUIZ_TOTAL,
  type Choice,
  type TutorBubble,
} from "@/lib/tutor-lesson";

interface Msg {
  id: number;
  role: "tutor" | "student";
  text?: string;
  figure?: "odd-squares";
}

/** The 1+3+5+7 = 4×4 dot proof, drawn in ordered sequential blues. */
function OddSquaresFigure() {
  const layers = [
    "var(--heat-1)",
    "var(--heat-2)",
    "var(--heat-3)",
    "var(--heat-4)",
  ];
  const pitch = 24;
  return (
    <div>
      <svg
        width={4 * pitch + 8}
        height={4 * pitch + 8}
        role="img"
        aria-label="Sixteen dots in a four-by-four square, coloured in L-shaped layers of 1, 3, 5 and 7 dots"
      >
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 4 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={col * pitch + pitch / 2 + 4}
              cy={row * pitch + pitch / 2 + 4}
              r={8}
              fill={layers[Math.max(row, col)]}
            />
          ))
        )}
      </svg>
      <p className="mt-1.5 text-[11px] text-soft">1 + 3 + 5 + 7 = 16 = 4 × 4</p>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 px-1 py-1" aria-label="Tutor is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 rounded-full bg-soft"
          style={{
            animation: "tutor-dot 1.1s ease-in-out infinite",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </span>
  );
}

export function LessonPlayer() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [busy, setBusy] = useState(true);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const timers = useRef<number[]>([]);
  const nextId = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addMsg = (m: Omit<Msg, "id">) =>
    setMessages((prev) => [...prev, { id: nextId.current++, ...m }]);

  const later = (delay: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, delay));
  };

  /**
   * Schedule a step's tutor bubbles, optionally preceded by a reply.
   * Every state update happens inside a timer callback, so this is safe to
   * call from the mount effect (which must not set state synchronously).
   */
  const playStep = (i: number, prelude?: string) => {
    const step = DEMO_LESSON.steps[i];
    let t = 500;
    const emit = (bubble: TutorBubble) => {
      const msg: Omit<Msg, "id"> =
        typeof bubble === "string"
          ? { role: "tutor", text: bubble }
          : { role: "tutor", figure: bubble.figure };
      later(t, () => addMsg(msg));
      t +=
        typeof bubble === "string"
          ? 450 + Math.min(1200, bubble.length * 13)
          : 1000;
    };
    if (prelude) emit(prelude);
    step.tutor.forEach(emit);
    later(t, () => {
      setStepIdx(i);
      if (step.end) setFinished(true);
      setBusy(false);
    });
  };

  const restart = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMessages([]);
    setScore(0);
    setFinished(false);
    setStepIdx(0);
    setBusy(true);
    playStep(0);
  };

  useEffect(() => {
    playStep(0);
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, busy, finished]);

  const step = DEMO_LESSON.steps[stepIdx];

  const choose = (c: Choice) => {
    if (busy || finished) return;
    addMsg({ role: "student", text: c.label });
    if (step.scored && c.correct) setScore((s) => s + 1);
    setBusy(true);
    playStep(stepIdx + 1, c.reply);
  };

  const phaseIdx = finished
    ? PHASES.length
    : PHASES.findIndex((p) => p.key === step.phase);

  return (
    <>
      <div className="mb-5">
        <Link
          href="/lessons"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink2 hover:text-ink"
        >
          <Icon name="arrow-left" size={14} />
          Lessons
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              {DEMO_LESSON.title}
            </h1>
            <p className="mt-0.5 text-[13px] text-ink2">
              {DEMO_LESSON.book} · Class {DEMO_LESSON.cls} ·{" "}
              {DEMO_LESSON.subject} · Chapter {DEMO_LESSON.chapter}, Lesson 1
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusChip tone="neutral">Guided preview</StatusChip>
            <span className="rounded-full border border-hairline px-2.5 py-1 text-[11px] font-medium text-ink2">
              ~{DEMO_LESSON.minutes} min
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Card className="flex min-w-0 flex-1 flex-col">
          <div
            ref={scrollRef}
            className="h-[520px] overflow-y-auto p-4 sm:p-5"
          >
            <ul className="space-y-3" aria-live="polite">
              {messages.map((m) =>
                m.role === "tutor" ? (
                  <li key={m.id} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] text-accent">
                      <Icon name="sparkles" size={13} />
                    </span>
                    <div className="max-w-[78%] rounded-lg rounded-tl-sm border border-hairline bg-page px-3 py-2 text-[13px] leading-relaxed whitespace-pre-line">
                      {m.figure === "odd-squares" ? <OddSquaresFigure /> : m.text}
                    </div>
                  </li>
                ) : (
                  <li key={m.id} className="flex justify-end">
                    <div className="max-w-[78%] rounded-lg rounded-tr-sm bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] px-3 py-2 text-[13px] font-medium">
                      {m.text}
                    </div>
                  </li>
                )
              )}
              {busy && (
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] text-accent">
                    <Icon name="sparkles" size={13} />
                  </span>
                  <div className="rounded-lg rounded-tl-sm border border-hairline bg-page px-3 py-2">
                    <TypingDots />
                  </div>
                </li>
              )}
              {finished && (
                <li className="pt-2">
                  <div className="rounded-xl border border-hairline bg-page p-4">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-7 place-items-center rounded-full bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-good">
                        <Icon name="check" size={15} strokeWidth={2.4} />
                      </span>
                      <p className="text-[13px] font-semibold">
                        Lesson complete
                      </p>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2">
                      {[
                        { label: "Quiz score", value: `${score}/${QUIZ_TOTAL}` },
                        { label: "Sections", value: "5 of 5" },
                        { label: "Time", value: `~${DEMO_LESSON.minutes} min` },
                      ].map((s) => (
                        <div key={s.label}>
                          <dd className="text-[15px] font-semibold tracking-tight">
                            {s.value}
                          </dd>
                          <dt className="text-[10px] text-soft">{s.label}</dt>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-ink2">
                      In the full product this result updates the student&apos;s
                      mastery, marks the chapter&apos;s first lesson complete,
                      and shows up across your dashboard.
                    </p>
                  </div>
                </li>
              )}
            </ul>
          </div>

          <div className="border-t border-hairline p-3 sm:p-4">
            {finished ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={restart}
                  className="rounded-lg border border-hairline px-3 py-1.5 text-xs font-medium text-ink2 hover:bg-page"
                >
                  Restart lesson
                </button>
                <Link
                  href="/lessons"
                  className="rounded-lg bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
                >
                  Back to Lessons
                </Link>
              </div>
            ) : (
              <>
                {step.choices && !busy && (
                  <div className="mb-2.5 flex flex-wrap gap-2">
                    {step.choices.map((c) => (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => choose(c)}
                        className="rounded-full border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-[var(--accent)] hover:text-accent"
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                )}
                <input
                  disabled
                  placeholder="Free conversation unlocks with the live AI tutor"
                  className="h-9 w-full cursor-not-allowed rounded-full border border-hairline bg-page px-3.5 text-xs text-ink placeholder:text-soft"
                />
              </>
            )}
          </div>
        </Card>

        <div className="w-full shrink-0 space-y-4 lg:w-64">
          <Card className="p-4">
            <h2 className="text-[13px] font-semibold tracking-tight">
              Lesson plan
            </h2>
            <ul className="mt-3 space-y-2.5">
              {PHASES.map((p, i) => {
                const state =
                  i < phaseIdx ? "done" : i === phaseIdx ? "current" : "todo";
                return (
                  <li key={p.key} className="flex items-center gap-2.5">
                    {state === "done" ? (
                      <span className="text-good">
                        <Icon name="check" size={14} strokeWidth={2.4} />
                      </span>
                    ) : (
                      <span
                        className={
                          state === "current" ? "text-accent" : "text-baseline"
                        }
                      >
                        <Icon name="dot" size={14} />
                      </span>
                    )}
                    <span
                      className={`text-xs ${
                        state === "current"
                          ? "font-semibold text-ink"
                          : state === "done"
                            ? "text-ink2"
                            : "text-soft"
                      }`}
                    >
                      {p.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="p-4">
            <h2 className="text-[13px] font-semibold tracking-tight">
              About this preview
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink2">
              This is a scripted walkthrough of one showcase chapter. The live
              AI tutor will adapt to each student — pace, language and
              mistakes — across every NCERT chapter, and write its results back
              to this dashboard.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
