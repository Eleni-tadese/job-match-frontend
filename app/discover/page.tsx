"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { discoverJobs, createApplication, getProfile, DiscoveredJob } from "@/lib/api";

function tier(score: number): { label: string; color: string; bar: string } {
  if (score >= 40)
    return { label: "strong", color: "text-[#2F6F6B]", bar: "bg-[#2F6F6B]" };
  if (score >= 15)
    return { label: "partial", color: "text-[#B8860B]", bar: "bg-[#B8860B]" };
  return { label: "weak", color: "text-[#B5533C]", bar: "bg-[#B5533C]" };
}

type SaveState = "idle" | "saving" | "saved" | "error";

export default function DiscoverPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("software-dev");

  const [jobs, setJobs] = useState<DiscoveredJob[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missingProfile, setMissingProfile] = useState(false);

  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (!profile || !profile.resume_text.trim()) {
          setMissingProfile(true);
        } else {
          setMissingProfile(false);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const results = await discoverJobs({
        search: search.trim() || undefined,
        category: category.trim() || undefined,
        limit: 20,
      });
      results.sort((a, b) => b.match_score - a.match_score);
      setJobs(results);
      setMissingProfile(false);
    } catch (err: any) {
      const msg = err?.message || "";
      if (msg.includes("No resume saved") || msg.includes("POST /profile")) {
        setMissingProfile(true);
        setError("No resume saved yet. Save your resume profile first to score live listings.");
      } else {
        setError(
          "Couldn't reach live job listings. Make sure the backend is running at http://127.0.0.1:8000."
        );
      }
      setJobs(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(job: DiscoveredJob) {
    setSaveStates((s) => ({ ...s, [job.id]: "saving" }));
    try {
      await createApplication({
        company: job.company_name,
        role: job.title,
        job_description: job.description,
        status: "applied",
        notes: `Found via Discover · ${job.category} · ${job.url}`,
      });
      setSaveStates((s) => ({ ...s, [job.id]: "saved" }));
    } catch {
      setSaveStates((s) => ({ ...s, [job.id]: "error" }));
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAF7] px-6 py-14">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 border-b border-[#e4e2db] pb-6">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-wide text-[#6b6f6b] hover:text-[#1B1D1B]"
          >
            ← Applications
          </Link>
          <p className="mt-3 font-mono text-xs uppercase tracking-widest text-[#6b6f6b]">
            Discover
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#1B1D1B]">
            Live jobs, scored for you
          </h1>
          <p className="mt-2 text-sm text-[#6b6f6b]">
            Real remote listings, matched against your saved resume.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-10 rounded-lg border border-[#e4e2db] bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                Search
              </label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                placeholder="backend engineer"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                Category
              </label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                placeholder="software-dev"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-md bg-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
          >
            {loading ? "Searching..." : "Search live jobs"}
          </button>
        </form>

        {missingProfile && (
          <div className="mb-6 rounded-lg border border-[#B8860B]/40 bg-[#FFFDF7] p-5">
            <p className="font-display font-semibold text-[#1B1D1B]">
              Resume Profile Required
            </p>
            <p className="mt-1 text-xs text-[#6b6f6b]">
              Discover pre-scores live jobs against your resume. Save your resume profile once to unlock automatic job scoring!
            </p>
            <Link
              href="/profile"
              className="mt-3 inline-block rounded-md bg-[#B8860B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-[#96700a] transition"
            >
              Go to Profile →
            </Link>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-md border border-[#B5533C]/30 bg-[#faf0ed] px-4 py-3 text-sm text-[#B5533C]">
            {error}
          </div>
        )}

        {jobs && jobs.length === 0 && !error && (
          <div className="rounded-lg border border-dashed border-[#e4e2db] px-6 py-16 text-center">
            <p className="font-mono text-sm text-[#6b6f6b]">
              No live listings matched. Try a broader search or category.
            </p>
          </div>
        )}

        {jobs && jobs.length > 0 && (
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#2F6F6B]">
              ✓ {jobs.length} listing{jobs.length !== 1 ? "s" : ""} ranked
            </p>
            {jobs.map((job) => {
              const t = tier(job.match_score);
              const state = saveStates[job.id] ?? "idle";
              return (
                <div
                  key={job.id}
                  className="rounded-lg border border-[#e4e2db] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-display font-semibold text-[#1B1D1B]">
                        {job.company_name}
                      </p>
                      <p className="text-sm text-[#6b6f6b]">{job.title}</p>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block font-mono text-xs text-[#B8860B] hover:text-[#96700a]"
                      >
                        view listing ↗
                      </a>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono text-2xl font-semibold ${t.color}`}>
                        {job.match_score.toFixed(1)}
                        <span className="text-sm">%</span>
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                        {t.label}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#eeece5]">
                    <div
                      className={`h-full ${t.bar}`}
                      style={{ width: `${Math.min(job.match_score, 100)}%` }}
                    />
                  </div>

                  {job.matched_keywords.length > 0 && (
                    <div className="mt-4">
                      <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                        Matched
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {job.matched_keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-[#eaf3f2] px-2 py-0.5 font-mono text-xs text-[#2F6F6B]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {job.missing_keywords.length > 0 && (
                    <div className="mt-3">
                      <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                        Missing
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {job.missing_keywords.slice(0, 8).map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-[#faf0ed] px-2 py-0.5 font-mono text-xs text-[#B5533C]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => handleSave(job)}
                      disabled={state === "saving" || state === "saved"}
                      className={`rounded-md px-4 py-2 font-mono text-xs uppercase tracking-wide text-white transition disabled:opacity-50 ${
                        state === "saved" ? "bg-[#2F6F6B]" : "bg-[#1B1D1B] hover:bg-black"
                      }`}
                    >
                      {state === "idle" && "Save to My Applications"}
                      {state === "saving" && "Saving..."}
                      {state === "saved" && "✓ Saved"}
                      {state === "error" && "Retry save"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}