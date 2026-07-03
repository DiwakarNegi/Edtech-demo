"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import {
  Avatar,
  Card,
  Meter,
  PageHeader,
  StatusChip,
} from "@/components/ui/primitives";
import { CLASSES, type ClassLevel } from "@/lib/ncert";
import {
  overallMastery,
  STUDENTS,
  studentsIn,
  studentStatus,
  type ClassFilter,
} from "@/lib/data";
import { daysAgoLabel } from "@/lib/format";

type SortKey = "roll" | "name" | "mastery-desc" | "mastery-asc" | "recent";
type StatusFilter = "all" | "good" | "flagged";

const HEADERS = [
  "Student",
  "Mastery",
  "Lessons",
  "Quiz avg",
  "Streak",
  "Last active",
  "Status",
  "",
];

export default function StudentsPage() {
  const [q, setQ] = useState("");
  const [cls, setCls] = useState<ClassFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("roll");

  const students = studentsIn(cls)
    .filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((s) => {
      if (status === "all") return true;
      const good = studentStatus(s).tone === "good";
      return status === "good" ? good : !good;
    })
    .sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "mastery-desc":
          return overallMastery(b) - overallMastery(a);
        case "mastery-asc":
          return overallMastery(a) - overallMastery(b);
        case "recent":
          return a.lastActive - b.lastActive;
        default:
          return (
            a.cls - b.cls ||
            a.section.localeCompare(b.section) ||
            a.rollNo - b.rollNo
          );
      }
    });

  return (
    <>
      <PageHeader
        title="Students"
        subtitle={`${STUDENTS.length} enrolled across Classes 6-10`}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">Search students</span>
          <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-soft">
            <Icon name="search" size={14} />
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search students"
            className="h-[30px] w-52 rounded-lg border border-hairline bg-surface pr-3 pl-8 text-xs text-ink placeholder:text-soft"
          />
        </label>

        <label className="sr-only" htmlFor="students-class">
          Filter by class
        </label>
        <select
          id="students-class"
          value={cls}
          onChange={(e) =>
            setCls(
              e.target.value === "all"
                ? "all"
                : (Number(e.target.value) as ClassLevel)
            )
          }
          className="h-[30px] rounded-lg border border-hairline bg-surface px-2 text-xs font-medium text-ink2"
        >
          <option value="all">All classes</option>
          {CLASSES.map((c) => (
            <option key={c} value={c}>
              Class {c}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="students-status">
          Filter by status
        </label>
        <select
          id="students-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="h-[30px] rounded-lg border border-hairline bg-surface px-2 text-xs font-medium text-ink2"
        >
          <option value="all">All statuses</option>
          <option value="good">On track</option>
          <option value="flagged">Needs attention</option>
        </select>

        <label className="sr-only" htmlFor="students-sort">
          Sort
        </label>
        <select
          id="students-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="h-[30px] rounded-lg border border-hairline bg-surface px-2 text-xs font-medium text-ink2"
        >
          <option value="roll">Sort: class &amp; roll</option>
          <option value="name">Sort: name A-Z</option>
          <option value="mastery-desc">Sort: mastery high-low</option>
          <option value="mastery-asc">Sort: mastery low-high</option>
          <option value="recent">Sort: recently active</option>
        </select>

        <span className="ml-auto text-xs text-soft">
          {students.length} of {STUDENTS.length} students
        </span>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[840px] border-collapse text-left">
          <caption className="sr-only">
            Student roster with mastery, lessons and activity
          </caption>
          <thead>
            <tr className="border-b border-hairline">
              {HEADERS.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-4 py-2.5 text-[11px] font-semibold text-soft first:pl-5 last:pr-5"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const m = overallMastery(s);
              const st = studentStatus(s);
              const quiz = Math.round(
                s.subjects.reduce((a, x) => a + x.quizAvg, 0) /
                  s.subjects.length
              );
              return (
                <tr
                  key={s.id}
                  className="border-b border-grid last:border-0 hover:bg-page"
                >
                  <td className="px-4 py-2.5 first:pl-5">
                    <Link
                      href={`/students/${s.id}`}
                      className="flex items-center gap-2.5"
                    >
                      <Avatar name={s.name} size={30} />
                      <span>
                        <span className="block text-[13px] font-medium">
                          {s.name}
                        </span>
                        <span className="block text-[11px] text-soft">
                          Class {s.cls}-{s.section} · Roll {s.rollNo}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-2">
                      <Meter value={m} className="w-20" />
                      <span className="text-xs text-ink2 tabular-nums">
                        {m}%
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-ink2 tabular-nums">
                    {s.lessonsDone}
                    <span className="text-soft"> / {s.lessonsTotal}</span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-ink2 tabular-nums">
                    {quiz}%
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-1 text-xs text-ink2 tabular-nums">
                      <span className="text-soft">
                        <Icon name="flame" size={13} />
                      </span>
                      {s.streak}d
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-ink2">
                    {daysAgoLabel(s.lastActive)}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusChip tone={st.tone}>{st.label}</StatusChip>
                  </td>
                  <td className="px-4 py-2.5 pr-5 text-right">
                    <Link
                      href={`/students/${s.id}`}
                      aria-label={`Open profile for ${s.name}`}
                      className="inline-grid size-7 place-items-center rounded-lg text-soft hover:bg-surface hover:text-ink"
                    >
                      <Icon name="chevron-right" size={15} />
                    </Link>
                  </td>
                </tr>
              );
            })}
            {students.length === 0 && (
              <tr>
                <td
                  colSpan={HEADERS.length}
                  className="px-5 py-10 text-center text-xs text-soft"
                >
                  No students match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}
