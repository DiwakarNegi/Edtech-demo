"use client";

import { useState } from "react";
import Link from "next/link";
import { ChartCard, niceMax } from "@/components/charts/core";
import { HBarChart } from "@/components/charts/HBarChart";
import { Icon } from "@/components/ui/Icon";
import {
  Avatar,
  Card,
  PageHeader,
  Segmented,
  StatusChip,
} from "@/components/ui/primitives";
import { CLASSES, type ClassLevel } from "@/lib/ncert";
import {
  attentionList,
  classCoverage,
  overallMastery,
  studentsIn,
  windowSums,
  type ClassFilter,
} from "@/lib/data";
import { downloadCsv } from "@/lib/csv";
import { daysAgoLabel, formatInt, formatMinutes } from "@/lib/format";

const BANDS = [
  { label: "81-100%", min: 81, max: 100 },
  { label: "61-80%", min: 61, max: 80 },
  { label: "41-60%", min: 41, max: 60 },
  { label: "21-40%", min: 21, max: 40 },
  { label: "0-20%", min: 0, max: 20 },
];

function ExportButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-medium text-ink2 hover:bg-page"
    >
      <Icon name="download" size={13} />
      {label}
    </button>
  );
}

export default function ReportsPage() {
  const [days, setDays] = useState<30 | 90>(30);
  const [cls, setCls] = useState<ClassFilter>("all");

  const students = studentsIn(cls);
  const scope = cls === "all" ? [...CLASSES] : [cls];

  // Mastery distribution -----------------------------------------------
  const masteries = students.map(overallMastery);
  const bandRows = BANDS.map((b) => {
    const count = masteries.filter((m) => m >= b.min && m <= b.max).length;
    return {
      label: b.label,
      value: count,
      extra: [
        {
          value: `${Math.round((count / Math.max(1, masteries.length)) * 100)}%`,
          name: "of this roster",
        },
      ],
    };
  });

  // Engagement by class --------------------------------------------------
  const engagement = scope.map((c) => {
    const { current } = windowSums(studentsIn(c), days);
    return {
      cls: c,
      hours: Math.round(current.minutes / 60),
      lessons: current.lessons,
    };
  });
  const hoursMax = niceMax(Math.max(1, ...engagement.map((e) => e.hours)));

  // Class summary ---------------------------------------------------------
  const summary = scope.map((c) => {
    const st = studentsIn(c);
    const { current } = windowSums(st, days);
    const cov = classCoverage(c);
    const avgMastery = Math.round(
      st.reduce((a, s) => a + overallMastery(s), 0) / Math.max(1, st.length)
    );
    const avgQuiz = Math.round(
      st.reduce(
        (a, s) =>
          a +
          s.subjects.reduce((x, sp) => x + sp.quizAvg, 0) / s.subjects.length,
        0
      ) / Math.max(1, st.length)
    );
    return {
      cls: c,
      students: st.length,
      avgMastery,
      avgQuiz,
      lessons: current.lessons,
      minutes: current.minutes,
      syllabus: Math.round((cov.completed / cov.total) * 100),
      flagged: attentionList(st).length,
    };
  });

  const totals = {
    students: summary.reduce((a, r) => a + r.students, 0),
    avgMastery: Math.round(
      summary.reduce((a, r) => a + r.avgMastery * r.students, 0) /
        Math.max(1, summary.reduce((a, r) => a + r.students, 0))
    ),
    avgQuiz: Math.round(
      summary.reduce((a, r) => a + r.avgQuiz * r.students, 0) /
        Math.max(1, summary.reduce((a, r) => a + r.students, 0))
    ),
    lessons: summary.reduce((a, r) => a + r.lessons, 0),
    minutes: summary.reduce((a, r) => a + r.minutes, 0),
    flagged: summary.reduce((a, r) => a + r.flagged, 0),
  };

  // Follow-up list ---------------------------------------------------------
  const followUp = attentionList(students);

  const exportSummary = () =>
    downloadCsv(
      `vidyadesk-class-summary-${days}d.csv`,
      [
        "Class",
        "Students",
        "Avg mastery %",
        "Avg quiz %",
        `Lessons (${days}d)`,
        `Study hours (${days}d)`,
        "Syllabus covered %",
        "Flagged students",
      ],
      summary.map((r) => [
        `Class ${r.cls}`,
        r.students,
        r.avgMastery,
        r.avgQuiz,
        r.lessons,
        Math.round(r.minutes / 60),
        r.syllabus,
        r.flagged,
      ])
    );

  const exportFollowUp = () =>
    downloadCsv(
      "vidyadesk-follow-up-list.csv",
      [
        "Student",
        "Class",
        "Roll no",
        "Mastery %",
        "Days since active",
        "Status",
        "Guardian phone",
      ],
      followUp.map(({ student, mastery, label }) => [
        student.name,
        `${student.cls}-${student.section}`,
        student.rollNo,
        mastery,
        student.lastActive,
        label,
        student.guardian,
      ])
    );

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Class performance summaries you can export and share"
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Segmented
          ariaLabel="Report period"
          value={days}
          onChange={setDays}
          options={[
            { value: 30, label: "Last 30 days" },
            { value: 90, label: "Last 90 days" },
          ]}
        />
        <label className="sr-only" htmlFor="reports-class">
          Filter by class
        </label>
        <select
          id="reports-class"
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
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Mastery distribution"
          subtitle={`${students.length} students by overall mastery band`}
          table={{
            headers: ["Mastery band", "Students"],
            rows: bandRows.map((b) => [b.label, b.value]),
          }}
        >
          <HBarChart
            rows={bandRows}
            max={Math.max(1, students.length)}
            unit=""
            rowH={44}
            tipName="students"
            ariaLabel="Number of students in each mastery band"
          />
        </ChartCard>

        <ChartCard
          title="Study time by class"
          subtitle={`Hours of practice in the last ${days} days`}
          table={{
            headers: ["Class", "Study hours", "Lessons completed"],
            rows: engagement.map((e) => [
              `Class ${e.cls}`,
              e.hours,
              e.lessons,
            ]),
          }}
        >
          <HBarChart
            rows={engagement.map((e) => ({
              label: `Class ${e.cls}`,
              value: e.hours,
              extra: [
                { value: formatInt(e.lessons), name: "lessons completed" },
              ],
            }))}
            max={hoursMax}
            unit="h"
            rowH={44}
            tipName="study time"
            ariaLabel="Study hours per class"
          />
        </ChartCard>
      </div>

      <Card className="mt-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight">
              Class summary
            </h2>
            <p className="mt-0.5 text-[11px] text-soft">
              Activity over the last {days} days · syllabus and mastery are
              all-time
            </p>
          </div>
          <ExportButton onClick={exportSummary} label="Export CSV" />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <caption className="sr-only">
              Per-class performance summary
            </caption>
            <thead>
              <tr className="border-b border-hairline">
                {[
                  "Class",
                  "Students",
                  "Avg mastery",
                  "Avg quiz",
                  `Lessons (${days}d)`,
                  `Study time (${days}d)`,
                  "Syllabus covered",
                  "Flagged",
                ].map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={`px-3 py-2 text-[11px] font-semibold text-soft ${
                      i > 0 ? "text-right" : ""
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((r) => (
                <tr key={r.cls} className="border-b border-grid">
                  <td className="px-3 py-2.5 text-[13px] font-medium">
                    Class {r.cls}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {r.students}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {r.avgMastery}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {r.avgQuiz}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {formatInt(r.lessons)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {formatMinutes(r.minutes)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {r.syllabus}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs text-ink2 tabular-nums">
                    {r.flagged}
                  </td>
                </tr>
              ))}
            </tbody>
            {summary.length > 1 && (
              <tfoot>
                <tr>
                  <td className="px-3 py-2.5 text-[13px] font-semibold">
                    All classes
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {totals.students}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {totals.avgMastery}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {totals.avgQuiz}%
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {formatInt(totals.lessons)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {formatMinutes(totals.minutes)}
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    —
                  </td>
                  <td className="px-3 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {totals.flagged}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight">
              Follow-up list
            </h2>
            <p className="mt-0.5 text-[11px] text-soft">
              Students needing a conversation, with guardian contacts for
              parent-teacher outreach
            </p>
          </div>
          <ExportButton onClick={exportFollowUp} label="Export CSV" />
        </div>

        {followUp.length === 0 ? (
          <p className="py-8 text-center text-xs text-soft">
            No students are flagged in this view.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <caption className="sr-only">
                Students needing follow-up, with guardian contacts
              </caption>
              <thead>
                <tr className="border-b border-hairline">
                  {["Student", "Mastery", "Last active", "Status", "Guardian"].map(
                    (h, i) => (
                      <th
                        key={h}
                        scope="col"
                        className={`px-3 py-2 text-[11px] font-semibold text-soft ${
                          i === 1 || i === 2 ? "text-right" : ""
                        }`}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {followUp.map(({ student, mastery, label, tone }) => (
                  <tr
                    key={student.id}
                    className="border-b border-grid last:border-0 hover:bg-page"
                  >
                    <td className="px-3 py-2">
                      <Link
                        href={`/students/${student.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <Avatar name={student.name} size={28} />
                        <span>
                          <span className="block text-[13px] font-medium">
                            {student.name}
                          </span>
                          <span className="block text-[11px] text-soft">
                            Class {student.cls}-{student.section} · Roll{" "}
                            {student.rollNo}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-right text-xs text-ink2 tabular-nums">
                      {mastery}%
                    </td>
                    <td className="px-3 py-2 text-right text-xs text-ink2">
                      {daysAgoLabel(student.lastActive)}
                    </td>
                    <td className="px-3 py-2">
                      <StatusChip tone={tone}>{label}</StatusChip>
                    </td>
                    <td className="px-3 py-2 text-xs text-ink2 tabular-nums">
                      {student.guardian}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
