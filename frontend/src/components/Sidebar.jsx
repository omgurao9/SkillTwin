import React from "react";
import {
  LayoutDashboard,
  FolderGit2,
  Sparkles,
  Target,
  ShieldCheck,
  Activity,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "sources", label: "Evidence Sources", icon: FolderGit2, badgeKey: "sources" },
  { id: "skills", label: "Skill Twin", icon: Sparkles, badgeKey: "skills" },
  { id: "match", label: "Job Match & Gaps", icon: Target },
];

export default function Sidebar({
  activeTab,
  onSelect,
  health,
  sourceCount,
  skillCount,
  chunkCount,
}) {
  const badges = {
    sources: sourceCount,
    skills: skillCount,
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200/80 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-r lg:border-b-0">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-4 lg:py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3z" />
              <path d="M12 12l8-4.5" />
              <path d="M12 12v9" />
              <path d="M12 12L4 7.5" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-900">
              SkillTwin
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Evidence Digital Twin
            </div>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium lg:hidden ${
            health.ok
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              health.ok ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />
          {health.ok ? "Live" : "Offline"}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-1 lg:px-3 lg:py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const badge = item.badgeKey ? badges[item.badgeKey] : null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`group flex shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-blue-300" : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {badge !== null && badge > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer status */}
      <div className="hidden space-y-3 border-t border-slate-100 p-4 lg:block">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <Activity className="h-3.5 w-3.5 text-slate-500" />
              Backend API
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                health.ok
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60"
                  : health.loading
                  ? "bg-slate-100 text-slate-500"
                  : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/60"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  health.ok
                    ? "bg-emerald-500"
                    : health.loading
                    ? "bg-slate-400 animate-pulse"
                    : "bg-rose-500"
                }`}
              />
              {health.ok ? "Connected" : health.loading ? "Checking" : "Offline"}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-200/60 pt-2.5 text-[11px]">
            <div>
              <div className="text-slate-400">Model</div>
              <div className="truncate font-mono font-medium text-slate-700">
                bge-small-en
              </div>
            </div>
            <div>
              <div className="text-slate-400">Chunks</div>
              <div className="font-mono font-medium text-slate-700 tabular-nums">
                {chunkCount ?? "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-slate-500">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            Retrieval signals highlight evidence — not proof of competence or
            hiring decisions.
          </span>
        </div>
      </div>
    </aside>
  );
}
