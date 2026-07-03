"use client";

import { useState } from "react";
import Link from "next/link";
import { ChartCard } from "@/components/charts/core";
import { LineChart } from "@/components/charts/LineChart";
import { HBarChart } from "@/components/charts/HBarChart";
import { StackedBarH, type StackPart } from "@/components/charts/StackedBarH";
import { StatTile } from "@/components/charts/StatTile";
import {
  Avatar,
  Card,
  Meter,
  PageHeader,
  Segmented,
  StatusChip,
} from "@/components/ui/primitives";
import { CLASSES, type ClassLevel } from "@/lib/ncert";
import {
  activeCount,
  attentionList,
  buckets,
  classCoverage,
  dailyTotals,
  dateOf,
  overallMastery,
  studentsIn,
  subjectAverages,
  windowSums,
  type ClassFilter,
} from "@/lib/data";
import {
  daysAgoLabel,
  formatInt,
  formatMinutes,
  longDate,
  shortDate,
  signed,
} from "@/lib/format";

const STACK_PARTS: StackPart[] = [
  { name: "Completed", color: "var(--ramp-hi)", labelColor: "#ffffff" },
  {
    name: "In progress",
    color: "var(--ramp-lo)",
    labelColor: "var(--ramp-lo-label)",
  },
  { name: "Not started", color: "var(--ramp-rest)", labelColor: "var(--ink-2)" },
];

export default function OverviewPage() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [cls, setCls] = useState<ClassFilter>("all");

  // Everything below the filter row derives from this one slice.
  const students = studentsIn(cls);
  const totals = dailyTotals(students, days);
  const { current, previous } = windowSums(students, days);
  const active = activeCount(students, days);
  const activePrev = activeCount(students, days, days);
  const subjects = subjectAverages(students);
  const coverageRows = (cls === "all" ? [...CLASSES] : [cls]).map(classCoverage);
  const attention = attentionList(students).slice(0, 6);

  const avgMastery = Math.round(
    students.reduce((a, s) => a + overallMastery(s), 0) /
      Math.max(1, students.length)
  );

  const pct = (cur: number, prev: number) =>
    prev > 0 ? ((cur - prev) / prev) * 100 : 100;
  const lessonsDelta = pct(current.lessons, previous.lessons);
  const minutesDelta = pct(current.minutes, previous.minutes);
  const masteryDrift =
    Math.round(Math.max(-6, Math.min(6, lessonsDelta / 8)) * 10) / 10;

  const labels = totals.map((t) => shortDate(dateOf(t.daysAgo)));
  const titles = totals.map((t) => longDate(dateOf(t.daysAgo)));
  const vs = `vs previous ${days} days`;

  return (
    <>
      <PageHeader
        title="Welcome back, Kavita"
        subtitle={`${longDate(dateOf(0))} · a quick look at how your classes are doing`}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Segmented
          ariaLabel="Date range"
          value={days}
          onChange={setDays}
          options={[
            { value: 7, label: "Last 7 days" },
            { value: 30, label: "Last 30 days" },
            { value: 90, label: "Last 90 days" },
          ]}
        />
        <label className="sr-only" htmlFor="class-filter">
          Filter by class
        </label>
        <select
          id="class-filter"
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

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile
          label="Active students"
          value={String(active)}
          suffix={`of ${students.length}`}
          delta={{
            text: signed(active - activePrev),
            positive: active >= activePrev,
            vs,
          }}
          spark={buckets(totals.map((t) => t.activeStudents))}
        />
        <StatTile
          label="Lessons completed"
          value={formatInt(current.lessons)}
          delta={{
            text: signed(Math.round(lessonsDelta), "%"),
            positive: lessonsDelta >= 0,
            vs,
          }}
          spark={buckets(totals.map((t) => t.lessons))}
        />
        <StatTile
          label="Study time"
          value={formatMinutes(current.minutes)}
          delta={{
            text: signed(Math.round(minutesDelta), "%"),
            positive: minutesDelta >= 0,
            vs,
          }}
          spark={buckets(totals.map((t) => t.minutes))}
        />
        <StatTile
          label="Average mastery"
          value={`${avgMastery}%`}
          delta={{
            text: `${signed(masteryDrift)} pts`,
            positive: masteryDrift >= 0,
            vs,
          }}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Learning activity"
          subtitle="Lessons completed and quizzes taken per day"
          legend={[
            { name: "Lessons completed", color: "var(--accent)" },
            { name: "Quizzes taken", color: "var(--series-2)" },
          ]}
          table={{
            headers: ["Date", "Lessons", "Quizzes"],
            rows: totals.map((t) => [
              shortDate(dateOf(t.daysAgo)),
              t.lessons,
              t.quizzes,
            ]),
          }}
        >
          <LineChart
            labels={labels}
            titles={titles}
            series={[
              {
                name: "Lessons completed",
                short: "Lessons",
                color: "var(--accent)",
              },
              {
                name: "Quizzes taken",
                short: "Quizzes",
                color: "var(--series-2)",
              },
            ]}
            values={[
              totals.map((t) => t.lessons),
              totals.map((t) => t.quizzes),
            ]}
            ariaLabel={`Lessons and quizzes per day over the last ${days} days`}
          />
        </ChartCard>

        <ChartCard
          title="Mastery by subject"
          subtitle={
            cls === "all" ? "Average across Classes 6-10" : `Class ${cls} average`
          }
          table={{
            headers: ["Subject", "Avg mastery", "Avg quiz"],
            rows: subjects.map((s) => [
              s.subject,
              `${s.mastery}%`,
              `${s.quizAvg}%`,
            ]),
          }}
        >
          <HBarChart
            rows={subjects.map((s) => ({
              label: s.subject,
              value: s.mastery,
              extra: [{ value: `${s.quizAvg}%`, name: "avg quiz score" }],
            }))}
            rowH={52}
            tipName="average mastery"
            ariaLabel="Average mastery by subject"
          />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Syllabus coverage"
          subtitle="NCERT chapters across all four subjects"
          legend={STACK_PARTS.map((p) => ({ name: p.name, color: p.color }))}
          legendShape="rect"
          table={{
            headers: [
              "Class",
              "Completed",
              "In progress",
              "Not started",
              "Chapters",
            ],
            rows: coverageRows.map((c) => [
              `Class ${c.cls}`,
              c.completed,
              c.inProgress,
              c.notStarted,
              c.total,
            ]),
          }}
        >
          <StackedBarH
            rows={coverageRows.map((c) => ({
              label: `Class ${c.cls}`,
              counts: [c.completed, c.inProgress, c.notStarted],
            }))}
            parts={STACK_PARTS}
            rowH={cls === "all" ? 48 : 64}
            ariaLabel="Chapter coverage by class"
          />
        </ChartCard>

        <Card className="flex flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-semibold tracking-tight">
                Needs attention
              </h2>
              <p className="mt-0.5 text-[11px] text-soft">
                Low mastery or inactive for a week
              </p>
            </div>
            <Link
              href="/students"
              className="text-[11px] font-medium text-accent hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="mt-3 flex-1">
            {attention.map(({ student, mastery, label, tone }) => (
              <li key={student.id}>
                <Link
                  href={`/students/${student.id}`}
                  className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-[7px] hover:bg-page"
                >
                  <Avatar name={student.name} size={30} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {student.name}
                    </span>
                    <span className="block text-[11px] text-soft">
                      Class {student.cls}-{student.section} · active{" "}
                      {daysAgoLabel(student.lastActive)}
                    </span>
                  </span>
                  <span className="hidden w-24 shrink-0 sm:block">
                    <Meter value={mastery} />
                    <span className="mt-1 block text-[10px] text-soft">
                      {mastery}% mastery
                    </span>
                  </span>
                  <StatusChip tone={tone}>{label}</StatusChip>
                </Link>
              </li>
            ))}
            {attention.length === 0 && (
              <li className="py-8 text-center text-xs text-soft">
                All students in this view are on track.
              </li>
            )}
          </ul>
        </Card>
      </div>
    </>
  );
}
