"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { batchMatchResume, getProfile, BatchMatchResult } from "@/lib/api";

function tier(score: number): { label: string; color: string; bar: string } {
  if (score >= 40)
    return { label: "strong", color: "text-[#2F6F6B]", bar: "bg-[#2F6F6B]" };
  if (score >= 15)
    return { label: "partial", color: "text-[#B8860B]", bar: "bg-[#B8860B]" };
  return { label: "weak", color: "text-[#B5533C]", bar: "bg-[#B5533C]" };
}

export default function MatchPage() {
  const [resumeText, setResumeText] = useState("");
  const [hasProfile, setHasProfile] = useState(false);
  const [results, setResults] = useState<BatchMatchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (profile && profile.resume_text) {
          setResumeText(profile.resume_text);
          setHasProfile(true);
        }
      })
      .finally(() => setLoadingProfile(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeText.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const data = await batchMatchResume(resumeText.trim());
      data.sort((a, b) => b.match_score - a.match_score);
      setResults(data);
      setTimeout(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (err) {
      setError(
        "Couldn't score your resume. Make sure you have at least one saved application, and the backend is running."
      );
    } finally {
      setLoading(false);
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
            Resume Matcher
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#1B1D1B]">
            Where do you fit best?
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-lg border border-[#e4e2db] bg-white p-6"
        >
          <div className="mb-1 flex items-center justify-between">
            <label className="font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
              Your resume
            </label>
            {!loadingProfile && (
              <Link
                href="/profile"
                className="font-mono text-xs text-[#B8860B] hover:text-[#96700a]"
              >
                {hasProfile ? "edit in profile" : "save to profile →"}
              </Link>
            )}
          </div>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
            placeholder={
              loadingProfile
                ? "Loading..."
                : "Paste your resume text, or save it once in Profile"
            }
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-md bg-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
          >
            {loading ? "Scoring..." : "Compute matches"}
          </button>
        </form>

        {error && (
          <div className="mb-6 rounded-md border border-[#B5533C]/30 bg-[#faf0ed] px-4 py-3 text-sm text-[#B5533C]">
            {error}
          </div>
        )}

        {results && (
          <div id="results" className="space-y-3 scroll-mt-8">
            <p className="font-mono text-xs uppercase tracking-widest text-[#2F6F6B]">
              ✓ {results.length} application{results.length !== 1 ? "s" : ""}{" "}
              ranked
            </p>
            {results.map((r) => {
              const t = tier(r.match_score);
              return (
                <div
                  key={r.id}
                  className="rounded-lg border border-[#e4e2db] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-display font-semibold text-[#1B1D1B]">
                        {r.company}
                      </p>
                      <p className="text-sm text-[#6b6f6b]">{r.role}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono text-2xl font-semibold ${t.color}`}>
                        {r.match_score.toFixed(1)}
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
                      style={{ width: `${Math.min(r.match_score, 100)}%` }}
                    />
                  </div>

                  {r.matched_keywords.length > 0 && (
                    <div className="mt-4">
                      <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                        Matched
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {r.matched_keywords.map((kw) => (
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

                  {r.missing_keywords.length > 0 && (
                    <div className="mt-3">
                      <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                        Missing
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {r.missing_keywords.slice(0, 8).map((kw) => (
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}