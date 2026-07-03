// Deterministic mock data for the prototype.
// Everything is generated from a fixed seed and a fixed anchor date so the
// server render and the client render always agree (no hydration drift).

import {
  CLASSES,
  NCERT,
  SUBJECTS,
  type ClassLevel,
  type Subject,
} from "./ncert";

/* ------------------------------------------------------------------ */
/* PRNG                                                                */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const rand = mulberry32(20260702);

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

/** Fixed "today" for the demo: Thursday, 2 July 2026. */
export const ANCHOR = { year: 2026, month: 6, day: 2 };

export const DAYS_TRACKED = 90;

/** Date for `daysAgo` days before the anchor (0 = today). */
export function dateOf(daysAgo: number): Date {
  return new Date(ANCHOR.year, ANCHOR.month, ANCHOR.day - daysAgo);
}

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface SubjectProgress {
  subject: Subject;
  /** 0-100 mastery estimate. */
  mastery: number;
  /** Chapters fully completed (chapters are studied in order). */
  completed: number;
  /** Chapters currently being studied. */
  inProgress: number;
  /** Average chapter-quiz score, 0-100. */
  quizAvg: number;
}

export interface DayActivity {
  minutes: number;
  lessons: number;
  quizzes: number;
}

export interface Student {
  id: string;
  name: string;
  cls: ClassLevel;
  section: "A" | "B";
  rollNo: number;
  /** Current daily-practice streak in days. */
  streak: number;
  /** Days since last activity (0 = today). */
  lastActive: number;
  guardian: string;
  subjects: SubjectProgress[];
  /** Last 90 days of activity, oldest first. */
  daily: DayActivity[];
  /** All-time AI-lesson units finished, out of `lessonsTotal`. */
  lessonsDone: number;
  lessonsTotal: number;
}

export type Tone = "good" | "warning" | "serious" | "critical" | "neutral";

/* ------------------------------------------------------------------ */
/* Name pool                                                           */
/* ------------------------------------------------------------------ */

const FIRST_NAMES = [
  "Aarav", "Ananya", "Vivaan", "Diya", "Aditya", "Saanvi", "Vihaan", "Aadhya",
  "Arjun", "Kiara", "Reyansh", "Myra", "Krishna", "Anika", "Ishaan", "Navya",
  "Rohan", "Ira", "Kabir", "Riya", "Dhruv", "Meera", "Ansh", "Zara", "Rudra",
  "Pari", "Aryan", "Avni", "Sai", "Ishita",
];

const LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Reddy", "Iyer",
  "Nair", "Das", "Bose", "Mehta", "Joshi", "Chauhan", "Yadav", "Mishra",
  "Kulkarni", "Rao", "Malhotra", "Bhat",
];

function shuffled<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Generation                                                          */
/* ------------------------------------------------------------------ */

// Subjects differ in difficulty: maths runs hardest, languages score higher.
const SUBJECT_BIAS: Record<Subject, number> = {
  Mathematics: -8,
  Science: -3,
  English: 7,
  "Social Science": 2,
};

// Per-class diligence profile: 2 strong, 5 steady, 2 wobbly, 1 at-risk.
const DILIGENCE_BANDS: Array<[number, number]> = [
  [0.8, 0.95], [0.78, 0.9],
  [0.55, 0.75], [0.52, 0.72], [0.5, 0.7], [0.55, 0.7], [0.5, 0.68],
  [0.38, 0.5], [0.36, 0.48],
  [0.18, 0.32],
];

function makeStudents(): Student[] {
  const firsts = shuffled(FIRST_NAMES, rand);
  const lasts = shuffled(LAST_NAMES, rand);
  const students: Student[] = [];
  let g = 0;

  for (const cls of CLASSES) {
    // Shuffle band order within the class so at-risk students are not always
    // the same roll number.
    const bands = shuffled(DILIGENCE_BANDS, rand);
    for (let i = 0; i < 10; i++, g++) {
      const [lo, hi] = bands[i];
      const diligence = lo + rand() * (hi - lo);
      const name = `${firsts[g % firsts.length]} ${lasts[g % lasts.length]}`;
      const id = `s${String(g + 1).padStart(2, "0")}`;

      const lastActive =
        diligence < 0.35
          ? 5 + Math.floor(rand() * 14)
          : diligence < 0.5
            ? Math.floor(rand() * 6)
            : Math.floor(rand() * 3);

      const streak =
        lastActive > 1 ? 0 : 1 + Math.round(rand() * diligence * 24);

      // Subject progress ------------------------------------------------
      const subjects: SubjectProgress[] = SUBJECTS.map((subject) => {
        const affinity = 0.85 + rand() * 0.3;
        const bias = SUBJECT_BIAS[subject];
        const mastery = Math.round(
          clamp(diligence * affinity * 100 + bias + (rand() - 0.5) * 12, 8, 97)
        );
        const chapterCount = NCERT[cls][subject].chapters.length;
        // Academic year started in April; by early July an average student
        // has covered roughly a third of the book.
        const coverage = clamp(
          0.12 + diligence * affinity * 0.5 + bias * 0.004,
          0.05,
          0.85
        );
        const completed = Math.min(
          chapterCount,
          Math.floor(chapterCount * coverage)
        );
        const inProgress = Math.min(
          chapterCount - completed,
          completed === chapterCount ? 0 : 1 + (rand() < 0.45 ? 1 : 0)
        );
        const quizAvg = Math.round(
          clamp(mastery + (rand() - 0.5) * 14, 5, 99)
        );
        return { subject, mastery, completed, inProgress, quizAvg };
      });

      // Daily activity ---------------------------------------------------
      const daily: DayActivity[] = [];
      for (let d = DAYS_TRACKED - 1; d >= 0; d--) {
        // d = days ago; array stays oldest-first.
        const date = dateOf(d);
        const dow = date.getDay();
        const dayFactor = dow === 0 ? 0.35 : dow === 6 ? 0.7 : 1;
        // The product is "growing": overall usage drifts upward over the term.
        const trend = 0.82 + 0.36 * ((DAYS_TRACKED - 1 - d) / (DAYS_TRACKED - 1));
        const silent = d < lastActive; // no activity since `lastActive` days
        const active =
          !silent && rand() < clamp(0.32 + diligence * 0.62, 0, 0.95) * dayFactor;

        if (!active) {
          daily.push({ minutes: 0, lessons: 0, quizzes: 0 });
          continue;
        }
        const minutes = Math.max(
          6,
          Math.round((10 + diligence * 42) * (0.5 + rand()) * dayFactor * trend)
        );
        const lessons = Math.max(0, Math.round(minutes / 26 + (rand() - 0.45)));
        const quizzes =
          lessons > 0
            ? Math.floor(lessons * (0.35 + rand() * 0.6))
            : minutes > 18 && rand() < 0.35
              ? 1
              : 0;
        daily.push({ minutes, lessons, quizzes });
      }

      // All-time lesson totals from chapter progress ---------------------
      let lessonsDone = 0;
      let lessonsTotal = 0;
      for (const sp of subjects) {
        const chapters = NCERT[cls][sp.subject].chapters;
        chapters.forEach((ch, idx) => {
          lessonsTotal += ch.lessons;
          if (idx < sp.completed) lessonsDone += ch.lessons;
          else if (idx < sp.completed + sp.inProgress)
            lessonsDone += Math.floor(ch.lessons / 2);
        });
      }

      students.push({
        id,
        name,
        cls,
        section: i < 5 ? "A" : "B",
        rollNo: (i % 5) + 1,
        streak,
        lastActive,
        guardian: `+91 ${70 + Math.floor(rand() * 28)}${String(
          Math.floor(rand() * 1e8)
        ).padStart(8, "0")}`,
        subjects,
        daily,
        lessonsDone,
        lessonsTotal,
      });
    }
  }
  return students;
}

export const STUDENTS: Student[] = makeStudents();

/* ------------------------------------------------------------------ */
/* Lookups & aggregation                                               */
/* ------------------------------------------------------------------ */

export type ClassFilter = ClassLevel | "all";

export function studentsIn(cls: ClassFilter): Student[] {
  return cls === "all" ? STUDENTS : STUDENTS.filter((s) => s.cls === cls);
}

export function getStudent(id: string): Student | undefined {
  return STUDENTS.find((s) => s.id === id);
}

export function overallMastery(s: Student): number {
  return Math.round(
    s.subjects.reduce((sum, sp) => sum + sp.mastery, 0) / s.subjects.length
  );
}

export function studentStatus(s: Student): { label: string; tone: Tone } {
  const m = overallMastery(s);
  if (m < 40 && s.lastActive >= 7) return { label: "At risk", tone: "critical" };
  if (m < 45) return { label: "Falling behind", tone: "serious" };
  if (s.lastActive >= 7) return { label: "Inactive", tone: "warning" };
  return { label: "On track", tone: "good" };
}

/** Last `days` of a student's activity, oldest first. */
export function windowOf(s: Student, days: number): DayActivity[] {
  return s.daily.slice(DAYS_TRACKED - days);
}

export interface DayTotal {
  daysAgo: number;
  minutes: number;
  lessons: number;
  quizzes: number;
  activeStudents: number;
}

/** Per-day totals across `students` for the last `days` days, oldest first. */
export function dailyTotals(students: Student[], days: number): DayTotal[] {
  const out: DayTotal[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const idx = DAYS_TRACKED - 1 - d;
    let minutes = 0;
    let lessons = 0;
    let quizzes = 0;
    let activeStudents = 0;
    for (const s of students) {
      const a = s.daily[idx];
      minutes += a.minutes;
      lessons += a.lessons;
      quizzes += a.quizzes;
      if (a.minutes > 0) activeStudents++;
    }
    out.push({ daysAgo: d, minutes, lessons, quizzes, activeStudents });
  }
  return out;
}

export interface WindowSums {
  minutes: number;
  lessons: number;
  quizzes: number;
}

/** Sums over the last `days` days, plus the same sums for the window before. */
export function windowSums(
  students: Student[],
  days: number
): { current: WindowSums; previous: WindowSums } {
  const sum = (from: number, to: number): WindowSums => {
    // daysAgo in [from, to)
    let minutes = 0,
      lessons = 0,
      quizzes = 0;
    for (const s of students) {
      for (let d = from; d < to && d < DAYS_TRACKED; d++) {
        const a = s.daily[DAYS_TRACKED - 1 - d];
        minutes += a.minutes;
        lessons += a.lessons;
        quizzes += a.quizzes;
      }
    }
    return { minutes, lessons, quizzes };
  };
  return { current: sum(0, days), previous: sum(days, days * 2) };
}

/**
 * Students with any activity in a `days`-long window ending `offsetDays`
 * before today (offset 0 = the current window).
 */
export function activeCount(
  students: Student[],
  days: number,
  offsetDays = 0
): number {
  const start = Math.max(0, DAYS_TRACKED - offsetDays - days);
  const end = DAYS_TRACKED - offsetDays;
  return students.filter((s) =>
    s.daily.slice(start, end).some((a) => a.minutes > 0)
  ).length;
}

export function subjectAverages(
  students: Student[]
): { subject: Subject; mastery: number; quizAvg: number }[] {
  return SUBJECTS.map((subject) => {
    let m = 0;
    let q = 0;
    for (const s of students) {
      const sp = s.subjects.find((x) => x.subject === subject)!;
      m += sp.mastery;
      q += sp.quizAvg;
    }
    const n = Math.max(1, students.length);
    return {
      subject,
      mastery: Math.round(m / n),
      quizAvg: Math.round(q / n),
    };
  });
}

export interface ClassCoverage {
  cls: ClassLevel;
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
}

/** Chapter-coverage counts summed over every student in a class. */
export function classCoverage(cls: ClassLevel): ClassCoverage {
  const students = STUDENTS.filter((s) => s.cls === cls);
  let completed = 0;
  let inProgress = 0;
  let total = 0;
  for (const s of students) {
    for (const sp of s.subjects) {
      const k = NCERT[cls][sp.subject].chapters.length;
      completed += sp.completed;
      inProgress += sp.inProgress;
      total += k;
    }
  }
  return { cls, completed, inProgress, notStarted: total - completed - inProgress, total };
}

export interface AttentionItem {
  student: Student;
  mastery: number;
  label: string;
  tone: Tone;
}

/** Students who need a teacher's attention, worst first. */
export function attentionList(students: Student[]): AttentionItem[] {
  return students
    .map((student) => {
      const { label, tone } = studentStatus(student);
      return { student, mastery: overallMastery(student), label, tone };
    })
    .filter((x) => x.tone !== "good")
    .sort((a, b) => a.mastery - b.mastery);
}

/* ------------------------------------------------------------------ */
/* Chapter-level detail                                                */
/* ------------------------------------------------------------------ */

export type ChapterState = "done" | "current" | "todo";

export function chapterState(
  s: Student,
  subject: Subject,
  chapterNumber: number
): ChapterState {
  const sp = s.subjects.find((x) => x.subject === subject)!;
  if (chapterNumber <= sp.completed) return "done";
  if (chapterNumber <= sp.completed + sp.inProgress) return "current";
  return "todo";
}

/** Deterministic quiz score for a completed chapter, else null. */
export function chapterQuiz(
  s: Student,
  subject: Subject,
  chapterNumber: number
): number | null {
  if (chapterState(s, subject, chapterNumber) !== "done") return null;
  const sp = s.subjects.find((x) => x.subject === subject)!;
  const jitter = (hashString(`${s.id}:${subject}:${chapterNumber}`) % 21) - 10;
  return clamp(sp.quizAvg + jitter, 18, 99);
}

export interface ChapterClassStats {
  done: number;
  current: number;
  students: number;
  avgQuiz: number | null;
}

/** How a whole class is doing on one chapter. */
export function chapterClassStats(
  cls: ClassLevel,
  subject: Subject,
  chapterNumber: number
): ChapterClassStats {
  const students = STUDENTS.filter((s) => s.cls === cls);
  let done = 0;
  let current = 0;
  let quizSum = 0;
  for (const s of students) {
    const st = chapterState(s, subject, chapterNumber);
    if (st === "done") {
      done++;
      quizSum += chapterQuiz(s, subject, chapterNumber)!;
    } else if (st === "current") current++;
  }
  return {
    done,
    current,
    students: students.length,
    avgQuiz: done > 0 ? Math.round(quizSum / done) : null,
  };
}

/* ------------------------------------------------------------------ */
/* Small series helpers                                                */
/* ------------------------------------------------------------------ */

/** Reduce a daily series to `n` bucket-sums (for sparklines). */
export function buckets(values: number[], n = 12): number[] {
  if (values.length <= n) return values;
  const size = values.length / n;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const from = Math.floor(i * size);
    const to = Math.floor((i + 1) * size);
    let sum = 0;
    for (let j = from; j < to; j++) sum += values[j];
    out.push(sum);
  }
  return out;
}

/** Weekly minute totals for one student (last 12 full weeks, oldest first). */
export function weeklyMinutes(s: Student, weeks = 12): number[] {
  const days = weeks * 7;
  const slice = windowOf(s, days);
  const out: number[] = [];
  for (let w = 0; w < weeks; w++) {
    let sum = 0;
    for (let d = 0; d < 7; d++) sum += slice[w * 7 + d].minutes;
    out.push(sum);
  }
  return out;
}
