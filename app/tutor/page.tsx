import type { Metadata } from "next";
import { LessonPlayer } from "@/components/tutor/LessonPlayer";

export const metadata: Metadata = {
  title: "AI Tutor preview · VidyaDesk",
  description:
    "Guided preview of an AI-tutor lesson for NCERT Class 6 Mathematics.",
};

export default function TutorPage() {
  return <LessonPlayer />;
}
