"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Card, Meter, PageHeader, Segmented } from "@/components/ui/primitives";
import { chapterClassStats, studentsIn } from "@/lib/data";
import { DEMO_LESSON } from "@/lib/tutor-lesson";
import {
  CLASSES,
  NCERT,
  SUBJECTS,
  totalLessons,
  type ClassLevel,
  type Subject,
} from "@/lib/ncert";

export default function LessonsPage() {
  const [cls, setCls] = useState<ClassLevel>(10);
  const [subject, setSubject] = useState<Subject>("Mathematics");

  const book = NCERT[cls][subject];
  const chapters = book.chapters;
  const classStudents = studentsIn(cls);
  const coverage = Math.round(
    (classStudents.reduce(
      (a, s) => a + s.subjects.find((x) => x.subject === subject)!.completed,
      0
    ) /
      Math.max(1, classStudents.length * chapters.length)) *
      100
  );

  return (
    <>
      <PageHeader
        title="NCERT lessons"
        subtitle="Chapter-by-chapter coverage for Classes 6-10"
      />

      <Card className="mb-5 flex flex-wrap items-center gap-4 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent">
          <Icon name="sparkles" size={19} />
        </span>
        <div className="min-w-0 flex-1 basis-72">
          <p className="text-[13px] font-semibold">AI Tutor lessons</p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink2">
            Every chapter below becomes an adaptive, conversational lesson
            taught by the AI tutor. Try the guided demo lesson to feel how it
            will work.
          </p>
        </div>
        <Link
          href="/tutor"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
        >
          <Icon name="sparkles" size={13} />
          Try a demo lesson
        </Link>
      </Card>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Segmented
          ariaLabel="Class"
          value={cls}
          onChange={setCls}
          options={CLASSES.map((c) => ({ value: c, label: `Class ${c}` }))}
        />
        <Segmented
          ariaLabel="Subject"
          value={subject}
          onChange={setSubject}
          options={SUBJECTS.map((s) => ({ value: s, label: s }))}
        />
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-accent">
            <Icon name="book" size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-semibold tracking-tight">
              {book.book}
            </h2>
            <p className="mt-0.5 text-xs text-ink2">
              Class {cls} · {subject} · {chapters.length} chapters ·{" "}
              {totalLessons(cls, subject)} tutor lessons planned
            </p>
          </div>
          <div className="w-40 shrink-0">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] text-soft">Class coverage</span>
              <span className="text-xs font-semibold tabular-nums">
                {coverage}%
              </span>
            </div>
            <Meter value={coverage} className="mt-1.5" />
          </div>
        </div>

        <ul className="mt-4">
          {chapters.map((ch) => {
            const stats = chapterClassStats(cls, subject, ch.number);
            const donePct = Math.round(
              (stats.done / Math.max(1, stats.students)) * 100
            );
            return (
              <li
                key={ch.number}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-grid py-3 last:border-0"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-hairline text-xs font-semibold text-ink2 tabular-nums">
                  {ch.number}
                </span>
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block truncate text-[13px] font-medium">
                    {ch.title}
                  </span>
                  <span className="block text-[11px] text-soft">
                    {ch.lessons} tutor lessons · avg quiz{" "}
                    {stats.avgQuiz != null ? `${stats.avgQuiz}%` : "—"}
                  </span>
                </span>
                <span className="flex w-48 shrink-0 items-center gap-2.5">
                  <Meter value={donePct} className="flex-1" />
                  <span className="w-16 text-[11px] text-soft tabular-nums">
                    {stats.done}/{stats.students} done
                  </span>
                </span>
                {cls === DEMO_LESSON.cls &&
                  subject === DEMO_LESSON.subject &&
                  ch.number === DEMO_LESSON.chapter && (
                    <Link
                      href="/tutor"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-hairline px-2.5 py-1 text-[11px] font-medium text-ink2 hover:bg-page"
                    >
                      <span className="text-accent">
                        <Icon name="sparkles" size={11} />
                      </span>
                      Preview lesson
                    </Link>
                  )}
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
