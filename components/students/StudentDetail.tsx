"use client";

import { useState } from "react";
import Link from "next/link";
import { ChartCard } from "@/components/charts/core";
import { Heatmap } from "@/components/charts/Heatmap";
import { HBarChart } from "@/components/charts/HBarChart";
import { LineChart } from "@/components/charts/LineChart";
import { StatTile } from "@/components/charts/StatTile";
import { Icon } from "@/components/ui/Icon";
import {
  Avatar,
  Card,
  Segmented,
  StatusChip,
} from "@/components/ui/primitives";
import {
  chapterQuiz,
  chapterState,
  dateOf,
  overallMastery,
  studentStatus,
  weeklyMinutes,
  windowOf,
  type Student,
} from "@/lib/data";
import { bookFor, chaptersFor, SUBJECTS, type Subject } from "@/lib/ncert";
import {
  daysAgoLabel,
  formatMinutes,
  shortDate,
  signed,
  weekdayName,
} from "@/lib/format";

export function StudentDetail({ student }: { student: Student }) {
  const [subject, setSubject] = useState<Subject>("Mathematics");

  const mastery = overallMastery(student);
  const status = studentStatus(student);
  const quiz = Math.round(
    student.subjects.reduce((a, x) => a + x.quizAvg, 0) /
      student.subjects.length
  );

  const sumMinutes = (slice: { minutes: number }[]) =>
    slice.reduce((a, d) => a + d.minutes, 0);
  const cur30 = sumMinutes(student.daily.slice(60));
  const prev30 = sumMinutes(student.daily.slice(30, 60));
  const minutesDelta =
    prev30 > 0 ? Math.round(((cur30 - prev30) / prev30) * 100) : 100;

  const weekly = weeklyMinutes(student);
  const weekLabels = weekly.map((_, w) => shortDate(dateOf(83 - w * 7)));
  const weekTitles = weekLabels.map((l) => `Week of ${l}`);
  const last84 = windowOf(student, 84);
  const heatDays = last84.map((a, i) => ({
    daysAgo: 83 - i,
    minutes: a.minutes,
  }));

  // Practice-pattern stats shown beside the heatmap
  const activeDays = last84.filter((a) => a.minutes > 0).length;
  const total84 = last84.reduce((a, d) => a + d.minutes, 0);
  const avgSession = activeDays > 0 ? Math.round(total84 / activeDays) : 0;
  const dowMinutes = Array<number>(7).fill(0);
  last84.forEach((a, i) => {
    dowMinutes[dateOf(83 - i).getDay()] += a.minutes;
  });
  const bestDow = dowMinutes.indexOf(Math.max(...dowMinutes));
  let longestStreak = 0;
  let run = 0;
  for (const a of last84) {
    run = a.minutes > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }
  const practiceStats = [
    { label: "Active days", value: `${activeDays} of 84` },
    { label: "Avg per active day", value: `${avgSession} min` },
    { label: "Most active on", value: `${weekdayName(bestDow)}s` },
    { label: "Longest streak", value: `${longestStreak} days` },
  ];

  const chapters = chaptersFor(student.cls, subject);

  return (
    <>
      <div className="mb-5">
        <Link
          href="/students"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink2 hover:text-ink"
        >
          <Icon name="arrow-left" size={14} />
          All students
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Avatar name={student.name} size={52} />
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight">
              {student.name}
            </h1>
            <p className="mt-0.5 text-[13px] text-ink2">
              Class {student.cls}-{student.section} · Roll {student.rollNo} ·
              Guardian {student.guardian}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <StatusChip tone={status.tone}>{status.label}</StatusChip>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-[11px] font-medium text-ink2">
              <span className="text-soft">
                <Icon name="flame" size={12} />
              </span>
              {student.streak}-day streak
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-[11px] font-medium text-ink2">
              <span className="text-soft">
                <Icon name="clock" size={12} />
              </span>
              Active {daysAgoLabel(student.lastActive)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Overall mastery" value={`${mastery}%`} />
        <StatTile
          label="Lessons completed"
          value={String(student.lessonsDone)}
          suffix={`of ${student.lessonsTotal}`}
        />
        <StatTile label="Average quiz score" value={`${quiz}%`} />
        <StatTile
          label="Study time (30 days)"
          value={formatMinutes(cur30)}
          delta={{
            text: signed(minutesDelta, "%"),
            positive: minutesDelta >= 0,
            vs: "vs previous 30 days",
          }}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Weekly study time"
          subtitle="Minutes per week, last 12 weeks"
          table={{
            headers: ["Week", "Minutes"],
            rows: weekly.map((m, w) => [weekTitles[w], m]),
          }}
        >
          <LineChart
            labels={weekLabels}
            titles={weekTitles}
            series={[{ name: "Study minutes", color: "var(--accent)" }]}
            values={[weekly]}
            area
            unit=" min"
            ariaLabel={`Weekly study minutes for ${student.name}`}
          />
        </ChartCard>

        <ChartCard
          title="Mastery by subject"
          subtitle="With average chapter-quiz scores"
          table={{
            headers: ["Subject", "Mastery", "Quiz avg", "Chapters done"],
            rows: student.subjects.map((sp) => [
              sp.subject,
              `${sp.mastery}%`,
              `${sp.quizAvg}%`,
              sp.completed,
            ]),
          }}
        >
          <HBarChart
            rows={student.subjects.map((sp) => ({
              label: sp.subject,
              value: sp.mastery,
              extra: [{ value: `${sp.quizAvg}%`, name: "avg quiz score" }],
            }))}
            rowH={52}
            tipName="mastery"
            ariaLabel={`Mastery by subject for ${student.name}`}
          />
        </ChartCard>
      </div>

      <div className="mt-4">
        <ChartCard
          title="Practice activity"
          subtitle="Daily practice minutes, last 12 weeks"
          table={{
            headers: ["Week", "Minutes", "Active days"],
            rows: weekly.map((m, w) => [
              weekTitles[w],
              m,
              last84.slice(w * 7, w * 7 + 7).filter((a) => a.minutes > 0)
                .length,
            ]),
          }}
        >
          <div className="flex flex-wrap items-center gap-x-12 gap-y-5">
            <Heatmap
              days={heatDays}
              ariaLabel={`Daily practice minutes for ${student.name}, last 12 weeks`}
            />
            <dl className="grid min-w-56 flex-1 grid-cols-2 content-center gap-x-8 gap-y-6">
              {practiceStats.map((s) => (
                <div key={s.label}>
                  <dt className="text-[11px] text-soft">{s.label}</dt>
                  <dd className="mt-0.5 text-[17px] font-semibold tracking-tight">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </ChartCard>
      </div>

      <Card className="mt-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight">
              Chapter progress
            </h2>
            <p className="mt-0.5 text-[11px] text-soft">
              {bookFor(student.cls, subject)} · NCERT Class {student.cls}
            </p>
          </div>
          <Segmented
            ariaLabel="Subject"
            value={subject}
            onChange={setSubject}
            options={SUBJECTS.map((s) => ({ value: s, label: s }))}
          />
        </div>

        <ul className="mt-3">
          {chapters.map((ch) => {
            const state = chapterState(student, subject, ch.number);
            const score = chapterQuiz(student, subject, ch.number);
            return (
              <li
                key={ch.number}
                className="flex items-center gap-3 border-b border-grid py-2.5 last:border-0"
              >
                {state === "done" ? (
                  <span className="text-good">
                    <Icon name="check" size={15} strokeWidth={2.2} />
                  </span>
                ) : state === "current" ? (
                  <span className="text-accent">
                    <Icon name="book" size={15} />
                  </span>
                ) : (
                  <span className="text-baseline">
                    <Icon name="dot" size={15} />
                  </span>
                )}
                <span className="w-10 shrink-0 text-[11px] text-soft tabular-nums">
                  Ch {ch.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate text-[13px] ${
                      state === "todo" ? "text-ink2" : "font-medium text-ink"
                    }`}
                  >
                    {ch.title}
                  </span>
                  <span className="block text-[11px] text-soft">
                    {ch.lessons} tutor lessons
                  </span>
                </span>
                <span className="shrink-0 text-[11px]">
                  {state === "done" ? (
                    <span className="text-ink2 tabular-nums">
                      Quiz {score}%
                    </span>
                  ) : state === "current" ? (
                    <span className="font-medium text-ink2">In progress</span>
                  ) : (
                    <span className="text-soft">Not started</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
