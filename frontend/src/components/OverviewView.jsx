import React from "react";
import {
  FolderGit2,
  FileText,
  Sparkles,
  Target,
  ArrowRight,
  CheckCircle2,
  Circle,
  Database,
  Cpu,
  Layers,
} from "lucide-react";

const PIPELINE = [
  { icon: FolderGit2, title: "Ingest", desc: "GitHub repos & PDF resumes" },
  { icon: Layers, title: "Chunk", desc: "AST-aware code & line windows" },
  { icon: Cpu, title: "Embed", desc: "bge-small-en-v1.5 (384-d)" },
  { icon: Database, title: "Retrieve", desc: "PostgreSQL + pgvector cosine" },
];

export default function OverviewView({
  sources,
  skills,
  chunkCount,
  lastMatch,
  onNavigate,
}) {
  const githubCount = sources.filter((s) => s.kind === "github").length;
  const resumeCount = sources.filter((s) => s.kind === "resume").length;

  const steps = [
    {
      done: sources.length > 0,
      label: "Import a GitHub repo or upload a PDF resume",
      action: () => onNavigate("sources"),
      cta: "Add evidence",
    },
    {
      done: skills.length > 0,
      label: "Review detected skills and inspect code citations",
      action: () => onNavigate("skills"),
      cta: "View Skill Twin",
    },
    {
      done: Boolean(lastMatch),
      label: "Paste a job description to identify matches and gaps",
      action: () => onNavigate("match"),
      cta: "Analyze a job",
    },
  ];

  const stats = [
    {
      label: "GitHub Repos",
      value: githubCount,
      icon: FolderGit2,
      accent: "text-blue-600 bg-blue-50",
    },
    {
      label: "Resumes",
      value: resumeCount,
      icon: FileText,
      accent: "text-amber-600 bg-amber-50",
    },
    {
      label: "Indexed Chunks",
      value: chunkCount ?? "—",
      icon: Database,
      accent: "text-slate-700 bg-slate-100",
    },
    {
      label: "Skills Detected",
      value: skills.length,
      icon: Sparkles,
      accent: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/60">
            Local Workspace · Evidence-Backed
          </span>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            Your Professional Digital Twin
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Move from self-reported keywords to verifiable evidence. SkillTwin
            indexes your code and resumes with semantic embeddings, cites exact
            lines, and surfaces gaps against target roles.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate("sources")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <FolderGit2 className="h-4 w-4 text-slate-500" />
            Add Evidence
          </button>
          <button
            type="button"
            onClick={() => onNavigate("match")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800"
          >
            <Target className="h-4 w-4 text-blue-300" />
            Match Job
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {stat.label}
                </span>
                <span className={`rounded-lg p-1.5 ${stat.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Workflow checklist */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Quickstart Workflow
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Complete the vertical slice to inspect cited skill coverage.
          </p>
          <div className="mt-4 space-y-2.5">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {step.done ? (
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 shrink-0 text-slate-300" />
                  )}
                  <span
                    className={`text-sm ${
                      step.done
                        ? "font-medium text-slate-500 line-through decoration-slate-300"
                        : "font-medium text-slate-800"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={step.action}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {step.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {lastMatch && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-4 py-3">
              <div>
                <div className="text-xs font-semibold text-emerald-800">
                  Latest Job Match Result
                </div>
                <div className="mt-0.5 text-xs text-emerald-700">
                  {lastMatch.coverage}% requirement coverage ·{" "}
                  {lastMatch.requirements?.length || 0} requirements analyzed
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("match")}
                className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-xs ring-1 ring-emerald-200 transition hover:bg-emerald-50"
              >
                Open report
              </button>
            </div>
          )}
        </div>

        {/* Pipeline card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Active Embedding Pipeline
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            All retrieval runs locally with PostgreSQL + pgvector.
          </p>
          <div className="mt-4 space-y-3">
            {PIPELINE.map((stage, i) => {
              const Icon = stage.icon;
              return (
                <div key={stage.title} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold text-slate-400">
                        0{i + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-900">
                        {stage.title}
                      </span>
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {stage.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Skill snapshot */}
      {skills.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Detected Skills Snapshot
              </h2>
              <p className="text-xs text-slate-500">
                Skills with matching project or resume evidence chunks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("skills")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Inspect citations
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {skills.map((s) => (
              <button
                key={s.skill}
                type="button"
                onClick={() => onNavigate("skills")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {s.skill}
                <span className="font-mono text-[10px] text-slate-400">
                  {s.evidence?.length || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
