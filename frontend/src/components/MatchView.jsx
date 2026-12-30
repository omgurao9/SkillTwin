import React, { useMemo, useState } from "react";
import {
  Target,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Info,
} from "lucide-react";
import { api } from "../api";
import { SAMPLE_JOBS } from "../data/samples";
import CoverageRing from "./CoverageRing";
import EvidenceCard from "./EvidenceCard";

const STATUS_META = {
  supported: {
    label: "Supported",
    icon: CheckCircle2,
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    dot: "bg-emerald-500",
  },
  partial: {
    label: "Partial",
    icon: AlertTriangle,
    badge: "bg-amber-50 text-amber-700 ring-amber-200/70",
    dot: "bg-amber-500",
  },
  missing: {
    label: "No evidence",
    icon: HelpCircle,
    badge: "bg-rose-50 text-rose-700 ring-rose-200/70",
    dot: "bg-rose-500",
  },
};

export default function MatchView({ result, onResult, sourceCount, notify }) {
  const [jd, setJd] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(() => new Set());

  const counts = useMemo(() => {
    const reqs = result?.requirements || [];
    return {
      all: reqs.length,
      supported: reqs.filter((r) => r.status === "supported").length,
      partial: reqs.filter((r) => r.status === "partial").length,
      missing: reqs.filter((r) => r.status === "missing").length,
    };
  }, [result]);

  const visibleReqs = useMemo(() => {
    const reqs = result?.requirements || [];
    if (filter === "all") return reqs;
    return reqs.filter((r) => r.status === filter);
  }, [result, filter]);

  async function handleMatch(e) {
    e.preventDefault();
    const trimmed = jd.trim();
    if (trimmed.length < 20) {
      setError("Paste at least 20 characters of a job description.");
      return;
    }
    setError("");
    setRunning(true);
    try {
      const data = await api.matchJob(trimmed);
      onResult(data);
      setFilter("all");
      // Auto-expand the first two requirements so users immediately see citations
      setExpanded(new Set([0, 1]));
      notify("success", `Analyzed ${data.requirements.length} requirements.`);
    } catch (err) {
      setError(err.message);
      notify("error", err.message);
    } finally {
      setRunning(false);
    }
  }

  function toggleRow(idx) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Job Match &amp; Skill Gaps
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Compare role requirements against your indexed code and resume chunks
          using semantic retrieval and literal skill verification.
        </p>
      </div>

      {/* Job Description Input */}
      <form
        onSubmit={handleMatch}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="jd-input"
            className="text-sm font-semibold text-slate-900"
          >
            Target Job Description
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">
              Load sample:
            </span>
            {SAMPLE_JOBS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setJd(s.text);
                  setError("");
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="jd-input"
          rows={7}
          value={jd}
          onChange={(e) => {
            setJd(e.target.value);
            if (error) setError("");
          }}
          placeholder="Paste bullet points or paragraphs from a job posting (minimum 20 characters)…"
          className="mt-3 w-full resize-y rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
        />

        {sourceCount === 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              You have no evidence sources indexed yet. Matching will run, but
              all requirements will show no evidence found until you add a repo
              or resume.
            </span>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {jd.trim().length} / 20,000 chars
          </span>
          <button
            type="submit"
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing requirements…
              </>
            ) : (
              <>
                <Target className="h-4 w-4 text-blue-300" />
                Analyze Match
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results */}
      {result && (
        <div className="animate-fade-in space-y-5">
          {/* Summary Banner */}
          <div className="grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs md:grid-cols-12">
            <div className="flex items-center justify-center md:col-span-3 md:border-r md:border-slate-100 md:pr-5">
              <CoverageRing value={result.coverage} />
            </div>

            <div className="flex flex-col justify-between gap-4 md:col-span-9">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200/60 bg-emerald-50/60 p-3">
                  <div className="text-[11px] font-medium text-emerald-700">
                    Supported
                  </div>
                  <div className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
                    {counts.supported}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200/60 bg-amber-50/60 p-3">
                  <div className="text-[11px] font-medium text-amber-700">
                    Partial
                  </div>
                  <div className="mt-1 text-2xl font-bold text-amber-900 tabular-nums">
                    {counts.partial}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200/60 bg-rose-50/60 p-3">
                  <div className="text-[11px] font-medium text-rose-700">
                    No Evidence
                  </div>
                  <div className="mt-1 text-2xl font-bold text-rose-900 tabular-nums">
                    {counts.missing}
                  </div>
                </div>
              </div>

              {/* Skill Gaps */}
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  Identified Skill Gaps (no matching evidence found)
                </div>
                {result.missing_skills?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.missing_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-rose-200/70"
                      >
                        <HelpCircle className="h-3 w-3" />
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-emerald-700">
                    Every tracked skill referenced in this job description has
                    at least some supporting evidence in your twin.
                  </p>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{result.note}</span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: "All requirements", count: counts.all },
              { id: "supported", label: "Supported", count: counts.supported },
              { id: "partial", label: "Partial", count: counts.partial },
              { id: "missing", label: "No evidence", count: counts.missing },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Requirement Cards */}
          <div className="space-y-2.5">
            {visibleReqs.map((req, idx) => {
              const meta = STATUS_META[req.status] || STATUS_META.missing;
              const Icon = meta.icon;
              const isOpen = expanded.has(idx);
              const evidence = req.evidence || [];
              return (
                <div
                  key={`${idx}-${req.requirement.slice(0, 24)}`}
                  className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleRow(idx)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${meta.badge}`}
                        >
                          <Icon className="h-3 w-3" />
                          {meta.label}
                        </span>
                        {req.missing_skills?.map((ms) => (
                          <span
                            key={ms}
                            className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            Missing: {ms}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-sm font-medium text-slate-900">
                        {req.requirement}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 pt-1 text-xs text-slate-500">
                      <span className="hidden sm:inline">
                        {evidence.length} citation{evidence.length === 1 ? "" : "s"}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="space-y-3 border-t border-slate-100 bg-slate-50/40 p-4">
                      {evidence.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No evidence chunks were retrieved for this requirement.
                        </p>
                      ) : (
                        evidence.map((hit, i) => (
                          <EvidenceCard key={`${idx}-ev-${i}`} hit={hit} />
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
