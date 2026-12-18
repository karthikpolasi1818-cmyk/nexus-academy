"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  BookOpen,
  Search,
  Download,
  Printer,
  Sparkles,
  Loader2,
  ArrowLeft,
  Database,
  GraduationCap,
  Clock
} from "lucide-react";

import "katex/dist/katex.min.css";

type SavedNote = {
  id: number;
  subject: string;
  chapter: string;
  level: string;
  language: string;
  model?: string;
};

const levels = [
  "Absolute Beginner",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert"
];

export default function NotesPage() {
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [level, setLevel] = useState("Absolute Beginner");
  const [language, setLanguage] = useState("English");

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cached, setCached] = useState(false);
  const [model, setModel] = useState("");
  const [elapsed, setElapsed] = useState(0);

  const [search, setSearch] = useState("");
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [libraryError, setLibraryError] = useState("");

  async function loadLibrary(query = "") {
    try {
      setLibraryError("");

      const response = await fetch(
        `/api/nexus/notes?search=${encodeURIComponent(query)}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Could not load saved notes.");
      }

      setSavedNotes(await response.json());
    } catch {
      setLibraryError("Saved notes are temporarily unavailable.");
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setSubject(params.get("subject") || "");
    setChapter(params.get("chapter") || "");

    const requestedLevel = params.get("level");

    if (requestedLevel && levels.includes(requestedLevel)) {
      setLevel(requestedLevel);
    }

    loadLibrary();
  }, []);

  useEffect(() => {
    if (!loading) return;

    const start = Date.now();

    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [loading]);

  async function generateNotes() {
    if (!subject.trim() || !chapter.trim()) {
      setError("Enter a subject and chapter.");
      return;
    }

    setLoading(true);
    setElapsed(0);
    setError("");
    setContent("");
    setCached(false);
    setModel("");

    try {
      const response = await fetch("/api/nexus/notes/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subject,
          chapter,
          level,
          language
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Notes generation failed."
        );
      }

      setContent(data.content);
      setCached(Boolean(data.cached));
      setModel(data.model || "");
      await loadLibrary(search);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate notes."
      );
    } finally {
      setLoading(false);
    }
  }

  async function openNote(id: number) {
    setLoading(true);
    setElapsed(0);
    setError("");
    setContent("");

    try {
      const response = await fetch(`/api/nexus/notes/${id}`);

      if (!response.ok) {
        throw new Error("Unable to open saved notes.");
      }

      const data = await response.json();

      setSubject(data.subject);
      setChapter(data.chapter);
      setLevel(data.level);
      setLanguage(data.language);
      setContent(data.content);
      setModel(data.model || "");
      setCached(true);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open notes."
      );
    } finally {
      setLoading(false);
    }
  }

  function downloadNotes() {
    const blob = new Blob([content], {
      type: "text/markdown;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download =
      `${subject}-${chapter}`.replace(/[^a-zA-Z0-9_-]/g, "_") + ".md";

    anchor.click();
    URL.revokeObjectURL(url);
  }

  const field =
    "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500";

  return (
    <main className="min-h-screen bg-[#080d19] text-slate-100">
      <div className="mx-auto max-w-[1500px] px-5 py-10">

        <header className="mb-10 print:hidden">
          <a
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400"
          >
            <ArrowLeft size={16} />
            Back to Academy
          </a>

          <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-widest text-cyan-400">
            <BookOpen size={20} />
            NEXUS KNOWLEDGE LIBRARY
          </div>

          <h1 className="text-4xl font-bold md:text-5xl">
            Learn. Understand. Master.
          </h1><p className="text-sm text-cyan-400"><a href="/ultimate" className="underline">Sign in / create your student account</a> to save your own learning records.</p>

          <p className="mt-4 max-w-3xl text-slate-400">
            Generate chapter-wise educational notes for any subject,
            from absolute beginner to expert.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <span className="rounded-full border border-cyan-800 bg-cyan-950 px-3 py-2 text-cyan-300">
              GEMINI AI
            </span>

            <span className="rounded-full border border-slate-700 px-3 py-2">
              Persistent Knowledge Library
            </span>

            <span className="rounded-full border border-slate-700 px-3 py-2">
              Five Learning Levels
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">

          <aside className="space-y-6 print:hidden">

            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
                <Sparkles size={19} className="text-cyan-400" />
                Generate Notes
              </h2>

              <div className="space-y-4">

                <label className="block text-sm text-slate-400">
                  Subject
                  <input
                    className={`${field} mt-2`}
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="e.g. Machine Learning"
                  />
                </label>

                <label className="block text-sm text-slate-400">
                  Chapter
                  <input
                    className={`${field} mt-2`}
                    value={chapter}
                    onChange={e => setChapter(e.target.value)}
                    placeholder="e.g. Linear Regression"
                  />
                </label>

                <label className="block text-sm text-slate-400">
                  Learning Level
                  <select
                    className={`${field} mt-2`}
                    value={level}
                    onChange={e => setLevel(e.target.value)}
                  >
                    {levels.map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm text-slate-400">
                  Language
                  <select
                    className={`${field} mt-2`}
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                  >
                    {["English", "Hindi", "Telugu", "Tamil",
                      "French", "Spanish", "German", "Japanese"
                    ].map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <button
                  disabled={loading}
                  onClick={generateNotes}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                >
                  {loading
                    ? <Loader2 size={18} className="animate-spin" />
                    : <Sparkles size={18} />}

                  {loading ? `Preparing... ${elapsed}s` : "Generate Notes"}
                </button>

              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">

              <h2 className="mb-4 flex items-center gap-2 font-semibold">
                <Database size={18} className="text-cyan-400" />
                Saved Knowledge
              </h2>

              <form
                className="mb-4 flex gap-2"
                onSubmit={e => {
                  e.preventDefault();
                  loadLibrary(search);
                }}
              >
                <input
                  className={field}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search notes..."
                />

                <button
                  type="submit"
                  aria-label="Search saved notes"
                  className="rounded-xl border border-slate-700 px-3 hover:bg-slate-800"
                >
                  <Search size={18} />
                </button>
              </form>

              {libraryError && (
                <p className="mb-3 text-sm text-red-400">
                  {libraryError}
                </p>
              )}

              <div className="max-h-[450px] space-y-2 overflow-y-auto">

                {savedNotes.length === 0 && (
                  <p className="py-4 text-sm text-slate-500">
                    No matching notes found.
                  </p>
                )}

                {savedNotes.map(note => (
                  <button
                    key={note.id}
                    disabled={loading}
                    onClick={() => openNote(note.id)}
                    className="w-full rounded-xl border border-slate-800 p-3 text-left hover:border-cyan-700 disabled:opacity-50"
                  >
                    <div className="font-medium capitalize">
                      {note.chapter}
                    </div>

                    <div className="mt-1 text-xs capitalize text-slate-400">
                      {note.subject} | {note.level}
                    </div>
                  </button>
                ))}

              </div>
            </section>
          </aside>

          <section className="min-h-[650px] rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-9 print:border-none print:bg-white print:text-black">

            {error && (
              <div className="mb-5 rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">
                {error}
              </div>
            )}

            {loading && (
              <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
                <Loader2 size={45} className="mb-5 animate-spin text-cyan-400" />

                <h2 className="text-xl font-semibold">
                  Preparing your learning material
                </h2>

                <p className="mt-3 text-slate-400">
                  Checking the library and generating notes if needed.
                </p>

                <div className="mt-5 flex items-center gap-2 text-cyan-400">
                  <Clock size={17} />
                  {elapsed} seconds elapsed
                </div>
              </div>
            )}

            {!loading && !content && (
              <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
                <GraduationCap size={65} className="mb-6 text-cyan-400" />

                <h2 className="text-2xl font-semibold">
                  Your personal digital textbook
                </h2>

                <p className="mt-4 max-w-md text-slate-400">
                  Select a subject and chapter, or open existing notes
                  from your saved knowledge library.
                </p>
              </div>
            )}

            {!loading && content && (
              <>
                <div className="mb-8 border-b border-slate-800 pb-5 print:hidden">

                  <div className="mb-3 flex flex-wrap gap-2 text-xs">

                    <span className="rounded-full bg-cyan-950 px-3 py-1 text-cyan-300">
                      {cached ? "SAVED NOTES" : "AI GENERATED"}
                    </span>

                    <span className="rounded-full bg-slate-800 px-3 py-1">
                      {level}
                    </span>

                    {model && (
                      <span className="rounded-full bg-slate-800 px-3 py-1">
                        {model}
                      </span>
                    )}

                  </div>

                  <h2 className="text-3xl font-bold capitalize">
                    {chapter}
                  </h2>

                  <p className="mt-2 capitalize text-slate-400">
                    {subject}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">

                    <button
                      onClick={downloadNotes}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 hover:bg-slate-800"
                    >
                      <Download size={17} />
                      Download Markdown
                    </button>

                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 hover:bg-slate-800"
                    >
                      <Printer size={17} />
                      Print / Save PDF
                    </button>

                  </div>
                </div>

                <article className="space-y-4 leading-8
                  [&_h1]:mb-5 [&_h1]:text-3xl [&_h1]:font-bold
                  [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold
                  [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold
                  [&_ul]:list-disc [&_ul]:pl-6
                  [&_ol]:list-decimal [&_ol]:pl-6
                  [&_pre]:overflow-x-auto [&_pre]:rounded-xl
                  [&_pre]:bg-black/40 [&_pre]:p-5
                  [&_table]:w-full
                  [&_td]:border [&_td]:border-slate-700 [&_td]:p-3
                  [&_th]:border [&_th]:border-slate-700 [&_th]:p-3
                  [&_a]:text-cyan-400">

                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {content}
                  </ReactMarkdown>

                </article>

                <p className="mt-8 border-t border-slate-800 pt-4 text-xs text-slate-400 print:hidden">
                  AI-generated educational content. Verify important
                  technical, scientific and professional information.
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
