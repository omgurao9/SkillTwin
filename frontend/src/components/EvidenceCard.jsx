import React from "react";
import { FileCode2, FileText, Hash } from "lucide-react";

export default function EvidenceCard({ hit }) {
  const isResume =
    typeof hit.path === "string" && hit.path.toLowerCase().includes(".pdf");
  const sim = typeof hit.similarity === "number" ? hit.similarity : 0;
  const pct = Math.max(0, Math.min(100, Math.round(sim * 100)));

  const barColor =
    sim >= 0.7
      ? "bg-emerald-500"
      : sim >= 0.55
      ? "bg-blue-500"
      : "bg-slate-400";

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          {isResume ? (
            <FileText className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          ) : (
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          )}
          <span className="truncate font-mono text-[11px] font-medium text-slate-800">
            {hit.source}
          </span>
          <span className="text-slate-300">/</span>
          <span className="truncate font-mono text-[11px] text-slate-600">
            {hit.path}
          </span>
          {hit.start_line != null && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
              <Hash className="h-2.5 w-2.5" />
              {hit.start_line}
              {hit.end_line && hit.end_line !== hit.start_line
                ? `–${hit.end_line}`
                : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {Array.isArray(hit.terms) && hit.terms.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {hit.terms.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200/70"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center gap-1.5" title="Cosine similarity">
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
              {sim.toFixed(3)}
            </span>
          </div>
        </div>
      </div>

      <pre className="max-h-44 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
        {hit.content}
      </pre>
    </div>
  );
}
