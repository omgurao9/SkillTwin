import React, { useRef, useState } from "react";
import {
  FolderGit2,
  Upload,
  Trash2,
  Loader2,
  FileText,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Shield,
} from "lucide-react";
import { api } from "../api";
import { SAMPLE_REPOS } from "../data/samples";

export default function SourcesView({ sources, onChanged, notify }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [ingestingRepo, setIngestingRepo] = useState(false);
  const [ingestingPdf, setIngestingPdf] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [repoError, setRepoError] = useState("");
  const [pdfError, setPdfError] = useState("");
  const fileInputRef = useRef(null);

  async function handleGithubSubmit(e) {
    e.preventDefault();
    const trimmed = repoUrl.trim();
    if (!trimmed) {
      setRepoError("Enter a public GitHub repository URL.");
      return;
    }
    setRepoError("");
    setIngestingRepo(true);
    try {
      const res = await api.addGithubSource(trimmed);
      setRepoUrl("");
      notify("success", `Indexed ${res.name} (${res.chunks} chunks).`);
      await onChanged();
    } catch (err) {
      setRepoError(err.message);
      notify("error", err.message);
    } finally {
      setIngestingRepo(false);
    }
  }

  async function handlePdfFile(file) {
    if (!file) return;
    setPdfError("");
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setPdfError("Only PDF files are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPdfError("PDF must be 5 MB or smaller.");
      return;
    }
    setIngestingPdf(true);
    try {
      const res = await api.addResumeSource(file);
      notify("success", `Indexed ${res.name} (${res.chunks} chunks).`);
      await onChanged();
    } catch (err) {
      setPdfError(err.message);
      notify("error", err.message);
    } finally {
      setIngestingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete(src) {
    setDeletingId(src.id);
    try {
      await api.deleteSource(src.id);
      notify("success", `Removed ${src.name}.`);
      await onChanged();
    } catch (err) {
      notify("error", err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Evidence Sources
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Import public GitHub repositories and PDF resumes. Files are chunked,
          secret-redacted, embedded locally, and stored in PostgreSQL + pgvector.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* GitHub Ingestion Card */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <FolderGit2 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                GitHub Repository
              </h2>
              <p className="text-xs text-slate-500">
                Public repos only · up to 300 files / 30 MB archive
              </p>
            </div>
          </div>

          <form onSubmit={handleGithubSubmit} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="repo-url"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Repository URL
              </label>
              <input
                id="repo-url"
                type="url"
                value={repoUrl}
                onChange={(e) => {
                  setRepoUrl(e.target.value);
                  if (repoError) setRepoError("");
                }}
                placeholder="https://github.com/owner/repo"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                disabled={ingestingRepo}
              />
            </div>

            {repoError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{repoError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={ingestingRepo}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {ingestingRepo ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Fetching &amp; embedding repository…
                </>
              ) : (
                <>
                  <FolderGit2 className="h-4 w-4" />
                  Import Repository
                </>
              )}
            </button>
          </form>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 text-[11px] font-medium text-slate-500">
              Try an example repository:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_REPOS.map((r) => (
                <button
                  key={r.url}
                  type="button"
                  onClick={() => {
                    setRepoUrl(r.url);
                    setRepoError("");
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  title={r.hint}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resume Upload Card */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FileText className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Resume / Document PDF
              </h2>
              <p className="text-xs text-slate-500">
                PDF up to 5 MB · first 20 pages extracted per page
              </p>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              handlePdfFile(file);
            }}
            onClick={() => !ingestingPdf && fileInputRef.current?.click()}
            className={`mt-4 flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
              dragActive
                ? "border-blue-500 bg-blue-50/50"
                : "border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handlePdfFile(e.target.files?.[0])}
            />
            {ingestingPdf ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
                <p className="mt-2.5 text-sm font-medium text-slate-700">
                  Extracting text &amp; generating embeddings…
                </p>
              </>
            ) : (
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-slate-200">
                  <Upload className="h-4.5 w-4.5 text-slate-600" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-800">
                  Drop a PDF here or{" "}
                  <span className="text-blue-600">browse files</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Re-uploading the same filename replaces its previous vectors.
                </p>
              </>
            )}
          </div>

          {pdfError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{pdfError}</span>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
            <Shield className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>
              Common secrets and API keys are automatically redacted before
              embedding.
            </span>
          </div>
        </div>
      </div>

      {/* Indexed Sources List */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Indexed Evidence Sources
            </h2>
            <p className="text-xs text-slate-500">
              {sources.length === 0
                ? "No sources indexed yet."
                : `${sources.length} source${sources.length === 1 ? "" : "s"} active in vector store.`}
            </p>
          </div>
        </div>

        {sources.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FolderGit2 className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Your digital twin has no evidence yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Import a public GitHub repository or upload a PDF resume above to
              begin.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sources.map((src) => {
              const isGithub = src.kind === "github";
              return (
                <li
                  key={src.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isGithub
                          ? "bg-blue-50 text-blue-600"
                          : "bg-amber-50 text-amber-600"
                      }`}
                    >
                      {isGithub ? (
                        <FolderGit2 className="h-4 w-4" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-mono text-sm font-medium text-slate-900">
                          {src.name}
                        </span>
                        {isGithub && (
                          <a
                            href={`https://github.com/${src.name}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-400 transition hover:text-blue-600"
                            title="Open on GitHub"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 capitalize">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          {isGithub ? "GitHub repo" : "PDF resume"}
                        </span>
                        {typeof src.chunks === "number" && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono tabular-nums">
                              {src.chunks} chunk{src.chunks === 1 ? "" : "s"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(src)}
                    disabled={deletingId === src.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                  >
                    {deletingId === src.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
