"use client";

import { useEffect, useState } from "react";
import { departments, stages, levels } from "../../lib/experience";

export default function ExperiencePage() {
  const categories = Object.keys(departments);

  const [category, setCategory] = useState(categories[0]);
  const [branchIndex, setBranchIndex] = useState(0);
  const [level, setLevel] = useState("Beginner");
  const [course, setCourse] = useState("");
  const [customBranch, setCustomBranch] = useState("");
  const [completed, setCompleted] = useState<number[]>([]);
  const [submission, setSubmission] = useState("");
  const [feedback, setFeedback] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [workload, setWorkload] = useState(50);
  const [capacity, setCapacity] = useState(80);
  const [quality, setQuality] = useState(90);
  const [observations, setObservations] = useState("");
  const [saved, setSaved] = useState(false);

  const branch = departments[category][branchIndex];
  const subject = customBranch.trim() || branch.name;
  const topic = course.trim() || subject;

  const storageKey =
    "nexus-experience:" +
    JSON.stringify([category, subject, topic, level]);

  const progress = Math.round(completed.length / stages.length * 100);
  const utilization = Math.round(workload / capacity * 100);
  const output = Math.round(Math.min(workload, capacity) * quality / 100);

  useEffect(() => {
    setHydrated(false);
    try {
      const raw = localStorage.getItem(storageKey);
      const data = raw ? JSON.parse(raw) : {};
      setCompleted(Array.isArray(data.completed) ? data.completed : []);
      setSubmission(data.submission || "");
      setObservations(data.observations || "");
    } catch {
      setCompleted([]);
      setSubmission("");
      setObservations("");
    }
    setFeedback("");
    setSaved(false);
    setHydrated(true);
  }, [storageKey]);

  function saveProgress() {
    if (!hydrated) return;

    localStorage.setItem(storageKey, JSON.stringify({
      completed,
      submission,
      observations,
      updatedAt: new Date().toISOString()
    }));

    setSaved(true);
  }

  function toggleStage(index: number) {
    setSaved(false);
    setCompleted(old =>
      old.includes(index)
        ? old.filter(item => item !== index)
        : [...old, index]
    );
  }

  function reviewSubmission() {
    const checks = [
      ["Objective", /objective|goal|problem/i],
      ["Methodology", /method|procedure|approach|steps/i],
      ["Results", /result|output|finding/i],
      ["Testing", /test|validation|verify/i],
      ["Limitations", /limitation|risk|constraint/i],
      ["Conclusion", /conclusion|summary/i]
    ] as const;

    const missing = checks
      .filter(([, pattern]) => !pattern.test(submission))
      .map(([label]) => label);

    setFeedback(
      missing.length
        ? "Suggested sections to add: " + missing.join(", ")
        : "All six report sections detected. Verify your evidence, calculations and technical correctness with a qualified reviewer."
    );
  }

  function exportPortfolio() {
    const report = [
      "# NEXUS EXPERIENCE PORTFOLIO",
      "",
      "Branch: " + subject,
      "Course: " + topic,
      "Level: " + level,
      "Self-reported completion: " + progress + "%",
      "",
      "## Completed activities",
      ...stages.map((stage, index) =>
        (completed.includes(index) ? "[x] " : "[ ] ") + stage
      ),
      "",
      "## Experiment observations",
      observations,
      "",
      "## Project report",
      submission,
      "",
      "Educational simulation and self-reported practice.",
      "Not an accredited qualification or employment certificate."
    ].join("\n");

    const url = URL.createObjectURL(
      new Blob([report], { type: "text/markdown" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "nexus-experience-portfolio.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  const difficultyInstructions: Record<string, string> = {
    Beginner: "Follow worked examples and explain each step.",
    Intermediate: "Complete the task independently with limited guidance.",
    Advanced: "Compare alternatives, test edge cases and justify decisions.",
    Professional: "Produce reproducible evidence, validation and a risk assessment."
  };

  const panel = "rounded-2xl border border-slate-800 bg-slate-900/70 p-6";
  const input = "w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-5 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">

        <header className={panel}>
          <a href="/" className="text-sm text-cyan-400">
            Back to NEXUS ACADEMY
          </a>

          <p className="mt-6 text-sm tracking-widest text-cyan-400">
            NEXUS ACADEMY 51.0
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-6xl">
            NEXUS EXPERIENCE
          </h1>

          <p className="mt-4 text-slate-400">
            Universal Practical Learning and Virtual Industry Studio
          </p>
        </header>

        <section className={panel}>
          <h2 className="mb-5 text-2xl font-bold">
            Configure Your Learning Workspace
          </h2>

          <div className="grid gap-4 md:grid-cols-3">

            <label className="space-y-2">
              <span>Department</span>
              <select className={input} value={category}
                onChange={e => {
                  setCategory(e.target.value);
                  setBranchIndex(0);
                  setCustomBranch("");
                }}>
                {categories.map(item =>
                  <option key={item}>{item}</option>
                )}
              </select>
            </label>

            <label className="space-y-2">
              <span>Branch</span>
              <select className={input} value={branchIndex}
                onChange={e => {
                  setBranchIndex(Number(e.target.value));
                  setCustomBranch("");
                }}>
                {departments[category].map((item, index) =>
                  <option key={item.name} value={index}>
                    {item.name}
                  </option>
                )}
              </select>
            </label>

            <label className="space-y-2">
              <span>Difficulty</span>
              <select className={input} value={level}
                onChange={e => setLevel(e.target.value)}>
                {levels.map(item =>
                  <option key={item}>{item}</option>
                )}
              </select>
            </label>

            <label className="space-y-2">
              <span>Other branch (optional)</span>
              <input className={input}
                value={customBranch}
                onChange={e => setCustomBranch(e.target.value)}
                placeholder="Enter any academic branch"/>
            </label>

            <label className="space-y-2 md:col-span-2">
              <span>Course or subject</span>
              <input className={input}
                value={course}
                onChange={e => setCourse(e.target.value)}
                placeholder="Enter any course or subject"/>
            </label>
          </div>

          <p className="mt-4 text-slate-400">
            {difficultyInstructions[level]}
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-3">
          <section className={panel}>
            <p className="text-slate-400">Practice completion</p>
            <h2 className="mt-2 text-4xl font-bold text-cyan-400">
              {progress}%
            </h2>
            <div className="mt-4 h-2 rounded-full bg-slate-800">
              <div className="h-2 rounded-full bg-cyan-400"
                style={{width: progress + "%"}}/>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Self-reported, not verified competency
            </p>
          </section>

          <section className={panel}>
            <p className="text-slate-400">Virtual workplace</p>
            <h2 className="mt-3 text-xl font-bold">
              {customBranch ? subject + " Workplace" : branch.workplace}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Simulated educational environment
            </p>
          </section>

          <section className={panel}>
            <p className="text-slate-400">Current level</p>
            <h2 className="mt-3 text-2xl font-bold text-emerald-400">
              {level}
            </h2>
            <p className="mt-2">{topic}</p>
          </section>
        </div>

        <section className={panel}>
          <h2 className="text-2xl font-bold">Core Skills</h2>

          <div className="mt-5 flex flex-wrap gap-3">
            {(customBranch
              ? ["Subject Knowledge", "Practical Application", "Analysis", "Research"]
              : branch.skills
            ).map(skill =>
              <span key={skill}
                className="rounded-xl border border-cyan-900 bg-cyan-950/40 px-4 py-3">
                {skill}
              </span>
            )}
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-2xl font-bold">
            Practical Learning Roadmap
          </h2>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {stages.map((stage, index) =>
              <label key={stage}
                className="flex cursor-pointer items-center gap-4 rounded-xl border border-slate-800 p-4">
                <input type="checkbox"
                  className="h-5 w-5 accent-cyan-400"
                  checked={completed.includes(index)}
                  onChange={() => toggleStage(index)}/>
                <span>
                  {String(index + 1).padStart(2, "0")} — {stage}
                </span>
              </label>
            )}
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-2xl font-bold">
            Interactive Experiment Lab
          </h2>

          <p className="mt-3 text-slate-400">
            General capacity and quality experiment. This is a
            mathematical teaching model, not a validated physical
            or clinical simulator.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <label>
              Demand: {workload} units
              <input className="mt-3 w-full accent-cyan-400"
                type="range" min="10" max="150"
                value={workload}
                onChange={e => setWorkload(Number(e.target.value))}/>
            </label>

            <label>
              Capacity: {capacity} units
              <input className="mt-3 w-full accent-cyan-400"
                type="range" min="10" max="150"
                value={capacity}
                onChange={e => setCapacity(Number(e.target.value))}/>
            </label>

            <label>
              Quality yield: {quality}%
              <input className="mt-3 w-full accent-cyan-400"
                type="range" min="10" max="100"
                value={quality}
                onChange={e => setQuality(Number(e.target.value))}/>
            </label>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-950 p-5">
              <p>Demand / Capacity</p>
              <strong className="text-3xl text-cyan-400">
                {utilization}%
              </strong>
            </div>

            <div className="rounded-xl bg-slate-950 p-5">
              <p>Usable Output</p>
              <strong className="text-3xl text-emerald-400">
                {output}
              </strong>
            </div>

            <div className="rounded-xl bg-slate-950 p-5">
              <p>Unserved Demand</p>
              <strong className="text-3xl text-amber-400">
                {Math.max(0, workload - capacity)}
              </strong>
            </div>
          </div>

          <p className="mt-5">
            Experiment: change one parameter at a time, record
            the results and explain the relationship between
            demand, capacity and quality.
          </p>

          <textarea className={input + " mt-4 min-h-32"}
            value={observations}
            onChange={e => {
              setObservations(e.target.value);
              setSaved(false);
            }}
            placeholder="Record your experimental observations"/>
        </section>

        <section className={panel}>
          <p className="text-sm tracking-widest text-emerald-400">
            VIRTUAL INDUSTRY ASSIGNMENT
          </p>

          <h2 className="mt-3 text-2xl font-bold">
            {customBranch
              ? "Investigate a practical problem in " + topic
              : branch.assignment}
          </h2>

          <p className="mt-4 text-slate-400">
            Apply your knowledge of {topic} to investigate
            the problem and develop an evidence-based solution.
          </p>

          <ol className="mt-5 list-decimal space-y-3 pl-6">
            <li>Define the problem and expected outcomes.</li>
            <li>Identify the relevant concepts and assumptions.</li>
            <li>Collect appropriate public or synthetic data.</li>
            <li>Develop and test your proposed solution.</li>
            <li>Compare results against acceptance criteria.</li>
            <li>Document limitations, risks and improvements.</li>
          </ol>

          <h3 className="mt-6 text-xl font-bold">
            Capstone: {customBranch
              ? topic + " Applied Project"
              : branch.project}
          </h3>

          <p className="mt-3 text-slate-400">
            Deliver a project report, reproducible work,
            test evidence and a final demonstration.
          </p>

          {category === "Medicine and Healthcare" &&
            <p className="mt-5 rounded-xl border border-amber-900 p-4 text-amber-300">
              Educational fictional cases only. This does not
              replace supervised clinical training or medical advice.
            </p>
          }
        </section>

        <section className={panel}>
          <h2 className="text-2xl font-bold">
            Project Submission and Review
          </h2>

          <textarea
            className={input + " mt-5 min-h-64"}
            value={submission}
            onChange={e => {
              setSubmission(e.target.value);
              setSaved(false);
            }}
            placeholder={
              "Objective:\n\nMethodology:\n\nResults:\n\nTesting:\n\nLimitations:\n\nConclusion:"
            }/>

          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={reviewSubmission}
              className="rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950">
              Review Report Structure
            </button>

            <button onClick={saveProgress}
              className="rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950">
              Save Progress
            </button>

            <button onClick={exportPortfolio}
              className="rounded-xl border border-slate-600 px-5 py-3">
              Export Portfolio
            </button>
          </div>

          {feedback &&
            <div className="mt-5 rounded-xl border border-cyan-900 bg-cyan-950/30 p-5">
              <h3 className="font-bold">Report Structure Feedback</h3>
              <p className="mt-2">{feedback}</p>
              <p className="mt-2 text-xs text-slate-400">
                Keyword-based review, not AI grading or technical validation.
              </p>
            </div>
          }

          {saved &&
            <p className="mt-4 text-emerald-400">
              Progress saved on this browser.
            </p>
          }
        </section>

        <footer className="pb-10 text-center text-sm text-slate-500">
          NEXUS EXPERIENCE — Practice. Experiment. Build. Improve.
        </footer>

      </div>
    </main>
  );
}