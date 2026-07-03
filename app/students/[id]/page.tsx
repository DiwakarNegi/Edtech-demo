import { notFound } from "next/navigation";
import { StudentDetail } from "@/components/students/StudentDetail";
import { getStudent, STUDENTS } from "@/lib/data";

export function generateStaticParams() {
  return STUDENTS.map((s) => ({ id: s.id }));
}

export default async function StudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student = getStudent(id);
  if (!student) notFound();
  return <StudentDetail student={student} />;
}
