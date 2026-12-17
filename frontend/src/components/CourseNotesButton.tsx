"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

type Props = {
  subject?: string;
  chapter?: string;
  level?: string;
};

export default function CourseNotesButton({
  subject = "",
  chapter = "",
  level = "Absolute Beginner"
}: Props) {

  const params = new URLSearchParams({
    subject,
    chapter,
    level
  });

  return (
    <Link
      href={`/notes?${params.toString()}`}
      className="inline-flex items-center gap-2 rounded-xl border border-cyan-700 bg-cyan-950/40 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-900/50 print:hidden"
    >
      <BookOpen size={17} />
      Study Notes
    </Link>
  );
}
