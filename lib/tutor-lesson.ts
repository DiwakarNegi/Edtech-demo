// The scripted demo lesson for the AI-tutor preview.
// One hand-written showcase chapter; the live tutor later replaces this
// script with model-generated turns while the player UI stays the same.

import type { ClassLevel, Subject } from "./ncert";

export type Phase = "warmup" | "concept" | "example" | "practice" | "quiz";

export const PHASES: { key: Phase; label: string }[] = [
  { key: "warmup", label: "Warm-up" },
  { key: "concept", label: "Concept" },
  { key: "example", label: "Worked example" },
  { key: "practice", label: "Practice" },
  { key: "quiz", label: "Quick quiz" },
];

/** A tutor bubble: plain text, or a named figure the player knows how to draw. */
export type TutorBubble = string | { figure: "odd-squares" };

export interface Choice {
  label: string;
  /** Tutor's reaction to this choice. */
  reply: string;
  correct?: boolean;
}

export interface LessonStep {
  phase: Phase;
  tutor: TutorBubble[];
  /** Absent only on the terminal step. */
  choices?: Choice[];
  /** Counts toward the quiz score. */
  scored?: boolean;
  end?: boolean;
}

export interface DemoLesson {
  cls: ClassLevel;
  subject: Subject;
  chapter: number;
  title: string;
  book: string;
  minutes: number;
  steps: LessonStep[];
}

export const DEMO_LESSON: DemoLesson = {
  cls: 6,
  subject: "Mathematics",
  chapter: 1,
  title: "Patterns in Mathematics",
  book: "Ganita Prakash",
  minutes: 4,
  steps: [
    {
      phase: "warmup",
      tutor: [
        "Hi, I'm Vidya — your maths tutor for today.",
        "We're previewing Chapter 1 of Ganita Prakash: Patterns in Mathematics. Mathematics is often called the search for patterns, so let's go find some.",
      ],
      choices: [
        { label: "Let's go!", reply: "Love the energy. Warm-up first." },
        {
          label: "What exactly is a pattern?",
          reply:
            "Good question — a pattern is anything that repeats or changes by a rule. You'll spot one in about ten seconds.",
        },
      ],
    },
    {
      phase: "concept",
      tutor: ["Here's a sequence of numbers:", "1, 3, 5, 7, 9, …", "What comes next?"],
      choices: [
        {
          label: "10",
          reply:
            "Close — but look at the jumps. Each number is 2 more than the last, so after 9 comes 11.",
        },
        {
          label: "11",
          correct: true,
          reply: "Exactly. Every number jumps by 2 — that's the rule.",
        },
        {
          label: "12",
          reply:
            "Good guess — but check the jumps: +2 every time. So after 9 comes 11.",
        },
      ],
    },
    {
      phase: "concept",
      tutor: [
        "These are the odd numbers. Simple, right?",
        "But odd numbers are hiding one of the prettiest secrets in your whole textbook. Want to see it?",
      ],
      choices: [
        { label: "Show me", reply: "Here it comes." },
        {
          label: "A secret? In maths?",
          reply: "Oh yes. Mathematicians love secrets — watch this.",
        },
      ],
    },
    {
      phase: "example",
      tutor: [
        "Let's add odd numbers, one at a time:",
        "1 = 1\n1 + 3 = 4\n1 + 3 + 5 = 9\n1 + 3 + 5 + 7 = 16",
        "Look at the answers: 1, 4, 9, 16… recognise them?",
      ],
      choices: [
        {
          label: "They're square numbers!",
          correct: true,
          reply: "Yes! 1×1, 2×2, 3×3, 4×4. Odd numbers secretly build squares.",
        },
        {
          label: "Not sure",
          reply: "No problem — a picture makes it obvious. Look:",
        },
      ],
    },
    {
      phase: "example",
      tutor: [
        { figure: "odd-squares" },
        "Every odd number wraps around the square like an L. That's why the first k odd numbers always add up to k × k.",
        "You've just seen a proof mathematicians have loved for two thousand years.",
      ],
      choices: [
        { label: "That's actually cool", reply: "Told you. Now let's see you use it." },
        { label: "Let me try it", reply: "That's the spirit." },
      ],
    },
    {
      phase: "practice",
      tutor: [
        "1 + 3 + 5 + 7 + 9 — that's the first five odd numbers.",
        "Without adding them one by one: what's the total?",
      ],
      choices: [
        {
          label: "20",
          reply: "Careful — use the secret. Five odd numbers make 5 × 5 = 25.",
        },
        {
          label: "25",
          correct: true,
          reply:
            "5 × 5 = 25. You used the pattern instead of adding — that's real mathematical thinking.",
        },
        { label: "30", reply: "Check with the secret: five odd numbers = 5 × 5 = 25." },
      ],
    },
    {
      phase: "practice",
      tutor: [
        "One more pattern family: 1, 3, 6, 10, 15…",
        "These are the triangular numbers — each step adds one more than the last: +2, +3, +4, +5…",
        "So what comes after 15?",
      ],
      choices: [
        { label: "20", reply: "Close — the jumps keep growing: 15 + 6 = 21." },
        {
          label: "21",
          correct: true,
          reply: "15 + 6 = 21. You spotted the growing jump.",
        },
        {
          label: "18",
          reply: "The jumps grow each time — after +5 comes +6, so 15 + 6 = 21.",
        },
      ],
    },
    {
      phase: "quiz",
      tutor: [
        "Time for a quick three-question quiz. No pressure — it just shows me what stuck.",
        "Q1. What comes next: 1, 4, 9, 16, __?",
      ],
      scored: true,
      choices: [
        { label: "20", reply: "It's 25 — these are the squares, and 5 × 5 = 25." },
        { label: "25", correct: true, reply: "Correct — 5 × 5." },
        { label: "24", reply: "It's 25 — these are the square numbers." },
      ],
    },
    {
      phase: "quiz",
      tutor: ["Q2. The sum of the first 6 odd numbers is…"],
      scored: true,
      choices: [
        { label: "30", reply: "Remember the secret: 6 × 6 = 36." },
        { label: "36", correct: true, reply: "6 × 6 — the odd-number secret at work." },
        { label: "42", reply: "Use the square trick: 6 × 6 = 36." },
      ],
    },
    {
      phase: "quiz",
      tutor: ["Q3. Last one: 13, 10, 7, 4, __?"],
      scored: true,
      choices: [
        { label: "1", correct: true, reply: "Minus 3 each time — you've got it." },
        { label: "0", reply: "The rule is −3 each step, so 4 − 3 = 1." },
        { label: "2", reply: "Each step subtracts 3, so 4 − 3 = 1." },
      ],
    },
    {
      phase: "quiz",
      tutor: [
        "And that's your first lesson of Patterns in Mathematics — done.",
        "In the full app I'll remember exactly where you hesitated and pick tomorrow's practice for you. See you in Lesson 2.",
      ],
      end: true,
    },
  ],
};

export const QUIZ_TOTAL = DEMO_LESSON.steps.filter((s) => s.scored).length;
