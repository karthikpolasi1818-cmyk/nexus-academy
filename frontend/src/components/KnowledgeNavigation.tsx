"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap } from "lucide-react";

export default function KnowledgeNavigation() {

  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-800 bg-[#080d19]/95 px-5 py-3 text-slate-100 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">

        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-bold tracking-wide"
        >
          <GraduationCap size={22} className="text-cyan-400" />
          NEXUS ACADEMY
        </Link>

        <div className="flex items-center gap-3">

          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Academy
          </Link>

          <Link
            href="/notes"
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              pathname.startsWith("/notes")
                ? "bg-cyan-950 text-cyan-300"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BookOpen size={17} />
            Knowledge Library
          </Link>

        </div>
      </div>
    </nav>
  );
}
