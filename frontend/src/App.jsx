import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { api } from "./api";
import Sidebar from "./components/Sidebar";
import OverviewView from "./components/OverviewView";
import SourcesView from "./components/SourcesView";
import SkillsView from "./components/SkillsView";
import MatchView from "./components/MatchView";

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [health, setHealth] = useState({ ok: false, loading: true });
  const [sources, setSources] = useState([]);
  const [skills, setSkills] = useState([]);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [lastMatch, setLastMatch] = useState(null);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      await api.health();
      setHealth({ ok: true, loading: false });
      const srcData = await api.getSources();
      setSources(srcData || []);
      setSkillsLoading(true);
      try {
        const skData = await api.getSkills();
        setSkills(skData || []);
      } finally {
        setSkillsLoading(false);
      }
    } catch {
      setHealth({ ok: false, loading: false });
      setSkillsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const chunkCount = useMemo(() => {
    if (!sources.length) return 0;
    const hasChunks = sources.some((s) => typeof s.chunks === "number");
    if (!hasChunks) return null;
    return sources.reduce((sum, s) => sum + (s.chunks || 0), 0);
  }, [sources]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9] lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelect={setActiveTab}
        health={health}
        sourceCount={sources.length}
        skillCount={skills.length}
        chunkCount={chunkCount}
      />

      <main className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-5xl">
          {!health.loading && !health.ok && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Cannot reach the FastAPI backend on port 8000. Make sure
                PostgreSQL and uvicorn are running.
              </span>
              <button
                type="button"
                onClick={loadAll}
                className="shrink-0 rounded-md bg-white px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <OverviewView
              sources={sources}
              skills={skills}
              chunkCount={chunkCount}
              lastMatch={lastMatch}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "sources" && (
            <SourcesView
              sources={sources}
              onChanged={loadAll}
              notify={notify}
            />
          )}

          {activeTab === "skills" && (
            <SkillsView
              skills={skills}
              loading={skillsLoading}
              onRefresh={loadAll}
              onNavigate={setActiveTab}
              sourceCount={sources.length}
            />
          )}

          {activeTab === "match" && (
            <MatchView
              result={lastMatch}
              onResult={setLastMatch}
              sourceCount={sources.length}
              notify={notify}
            />
          )}
        </div>
      </main>

      {/* Toasts */}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg ${
              t.type === "success"
                ? "border-emerald-200 bg-white text-emerald-800"
                : "border-rose-200 bg-white text-rose-800"
            }`}
          >
            {t.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            )}
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== t.id))
              }
              className="ml-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
