# VidyaDesk — EdTech dashboard prototype

A teacher-facing dashboard for tracking student progress against the NCERT
syllabus (Classes 6-10), built as a clickable prototype. The AI tutor that will
teach the lessons is intentionally **not** implemented yet — the product
surfaces where it plugs in (chapter → "tutor lessons") are already modelled.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Everything runs on deterministic mock data — no
database or API keys needed. Append `?theme=dark` / `?theme=light` to force a
theme (there is also a toggle in the top bar).

## What's inside

| Page | What it shows |
|---|---|
| **Overview** (`/`) | KPI tiles, daily lessons/quizzes line chart, mastery by subject, syllabus coverage per class, "needs attention" list. One filter row (date range + class) rescopes every card. |
| **Students** (`/students`) | Searchable, filterable, sortable roster of all 50 students. |
| **Student profile** (`/students/[id]`) | Per-student KPIs, weekly study-time trend, subject mastery, practice heatmap with pattern stats, and chapter-by-chapter NCERT progress with quiz scores. |
| **Lessons** (`/lessons`) | NCERT books by class and subject with real chapter lists, per-chapter class coverage, and the AI-tutor teaser. |

## Where things live

- `lib/ncert.ts` — NCERT syllabus: classes, subjects, books, chapter lists.
  Chapter names follow the real textbooks (new-generation books for Class 6,
  rationalised editions for 7-10). Edit here to change the syllabus.
- `lib/data.ts` — mock data engine. Students, activity histories and progress
  are generated from a fixed seed and a fixed anchor date (2 Jul 2026), so
  server and client always render identically. Swap this module for a real API
  later; every page consumes plain functions from here.
- `components/charts/` — hand-rolled SVG charts (line, horizontal bars,
  stacked coverage, heatmap, sparkline). All interactive: crosshair or
  per-mark tooltips, keyboard navigation, and a table-view twin on every
  chart card (accessibility requirement).
- `app/globals.css` — the entire theme as CSS custom properties (light + dark
  under a `.dark` class). Re-brand by swapping the palette values there.

## AI Tutor preview

`/tutor` (also linked from the Lessons page) is a **scripted** guided lesson —
a chat-style walkthrough of Class 6 Maths, Chapter 1, with answer chips, a
lesson-plan rail, and a scored mini quiz. The script lives in
`lib/tutor-lesson.ts`; the live tutor later replaces that script with real
model turns while the player UI stays the same.

## Deliberate omissions (next milestones)

- **Live AI tutor** — the preview is scripted by design; no model calls yet.
- Auth, real persistence, and messaging (stubbed in the sidebar as
  "coming soon").
