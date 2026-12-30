import React, { useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  RefreshCw,
} from "lucide-react";
import EvidenceCard from "./EvidenceCard";

export default function SkillsView({
  skills,
  loading,
  onRefresh,
  onNavigate,
  sourceCount,
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (s) =>
        s.skill.toLowerCase().includes(q) ||
        (s.evidence || []).some(
          (e) =>
            (e.path || "").toLowerCase().includes(q) ||
            (e.source || "").toLowerCase().includes(q) ||
            (e.content || "").toLowerCase().includes(q)
        )
    );
  }, [skills, query]);

  function toggle(skillName) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(skillName)) next.delete(skillName);
      else next.add(skillName);
      return next;
    });
  }

  function expandAll() {
    setExpanded(new Set(filtered.map((s) => s.skill)));
  }

  function collapseAll() {
    setExpanded(new Set());
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Skill Twin Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Skills surfaced by combining semantic retrieval (pgvector) with
            traceable literal evidence from your indexed sources.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Profile
        </button>
      </div>

      {/* Controls */}
      {skills.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter skills, files, or code snippets…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">
              {filtered.length} of {skills.length} skills
            </span>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={expandAll}
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="font-medium text-slate-600 hover:text-slate-800"
            >
              Collapse
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && skills.length === 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-xs">
          <Sparkles className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2.5 text-sm font-semibold text-slate-800">
            {sourceCount === 0
              ? "No sources indexed yet"
              : "No tracked skills detected in current evidence"}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            {sourceCount === 0
              ? "Import a GitHub repository or upload a PDF resume to build your evidence-backed Skill Twin profile."
              : "Missing signal does not mean you lack a skill — add another repository or resume containing relevant code or documentation."}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("sources")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            Manage Sources
          </button>
        </div>
      )}

      {/* Skill list */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const isOpen = expanded.has(item.skill);
          const evidence = item.evidence || [];
          const topSim = evidence.length
            ? Math.max(...evidence.map((e) => e.similarity || 0))
            : 0;
          return (
            <div
              key={item.skill}
              className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs transition hover:border-slate-300"
            >
              <button
                type="button"
                onClick={() => toggle(item.skill)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {item.skill}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {evidence.length} cited chunk
                      {evidence.length === 1 ? "" : "s"}
                      {evidence[0]?.source ? ` · top match in ${evidence[0].source}` : ""}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="hidden items-center gap-2 sm:flex">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{
                          width: `${Math.max(0, Math.min(100, Math.round(topSim * 100)))}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                      {topSim.toFixed(3)}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="space-y-3 border-t border-slate-100 bg-slate-50/40 p-4">
                  {evidence.map((hit, i) => (
                    <EvidenceCard key={`${item.skill}-${i}`} hit={hit} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
