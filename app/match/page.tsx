"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { batchMatchResume, matchResume, getProfile, BatchMatchResult, MatchResult } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function tier(score: number): { label: string; color: string; bar: string } {
  if (score >= 40)
    return { label: "STRONG MATCH", color: "text-[#2F6F6B]", bar: "bg-[#2F6F6B]" };
  if (score >= 15)
    return { label: "FAIR MATCH", color: "text-[#B8860B]", bar: "bg-[#B8860B]" };
  return { label: "WEAK MATCH", color: "text-[#B5533C]", bar: "bg-[#B5533C]" };
}

export default function MatchPage() {
  const { user } = useAuth();
  const [matchMode, setMatchMode] = useState<"batch" | "single">("single");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [hasProfile, setHasProfile] = useState(false);

  const [batchResults, setBatchResults] = useState<BatchMatchResult[] | null>(null);
  const [singleResult, setSingleResult] = useState<MatchResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [emptyPipeline, setEmptyPipeline] = useState(false);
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

  async function handleBatchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeText.trim()) return;

    setLoading(true);
    setError(null);
    setEmptyPipeline(false);
    setBatchResults(null);
    try {
      const data = await batchMatchResume(resumeText.trim());
      data.sort((a, b) => b.match_score - a.match_score);
      setBatchResults(data);
      setTimeout(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (err: any) {
      setEmptyPipeline(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleSingleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeText.trim() || !jobDescription.trim()) return;

    setLoading(true);
    setError(null);
    setSingleResult(null);
    try {
      const data = await matchResume(resumeText.trim(), jobDescription.trim());
      setSingleResult(data);
      setTimeout(() => {
        document
          .getElementById("single-result")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (err: any) {
      setError(err?.message || "Couldn't score match. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1B1D1B]">
      <Header />

      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#1B1D1B]">
              Resume Matcher
            </h1>
            <p className="mt-2 text-sm text-[#6b6f6b]">
              Score your resume against a specific job posting or batch match against your application pipeline.
            </p>
          </div>

          {/* Match Mode Tabs */}
          <div className="mb-6 flex gap-3 border-b border-[#e4e2db] pb-4">
            <button
              onClick={() => {
                setMatchMode("single");
                setError(null);
                setEmptyPipeline(false);
              }}
              className={`font-mono text-xs uppercase tracking-wider transition ${
                matchMode === "single"
                  ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                  : "text-[#6b6f6b] hover:text-[#1B1D1B]"
              }`}
            >
              ⚡ Instant Single Job Match
            </button>
            <button
              onClick={() => {
                setMatchMode("batch");
                setError(null);
              }}
              className={`font-mono text-xs uppercase tracking-wider transition ${
                matchMode === "batch"
                  ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                  : "text-[#6b6f6b] hover:text-[#1B1D1B]"
              }`}
            >
              📊 Match Saved Application Pipeline
            </button>
          </div>

          {/* MODE 1: SINGLE INSTANT MATCH */}
          {matchMode === "single" && (
            <form
              onSubmit={handleSingleSubmit}
              className="mb-10 rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs space-y-4"
            >
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                    Your resume text
                  </label>
                  {!loadingProfile && (
                    <Link
                      href="/profile"
                      className="font-mono text-xs text-[#B8860B] hover:underline"
                    >
                      {hasProfile ? "edit in profile" : "save to profile →"}
                    </Link>
                  )}
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={6}
                  className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                  placeholder="Paste your resume text here..."
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                  Target Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={6}
                  className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                  placeholder="Paste the job description or role requirements here..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-[#1B1D1B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-black disabled:opacity-50 transition"
              >
                {loading ? "Calculating Match..." : "COMPUTE MATCH SCORE"}
              </button>
            </form>
          )}

          {/* MODE 2: BATCH PIPELINE MATCH */}
          {matchMode === "batch" && (
            <form
              onSubmit={handleBatchSubmit}
              className="mb-10 rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs"
            >
              <div className="mb-2 flex items-center justify-between">
                <label className="font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                  Your resume text
                </label>
                {!loadingProfile && (
                  <Link
                    href="/profile"
                    className="font-mono text-xs text-[#B8860B] hover:underline"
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
                className="mt-4 rounded-md bg-[#1B1D1B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-black disabled:opacity-50 transition"
              >
                {loading ? "Scoring Pipeline..." : "COMPUTE BATCH MATCHES"}
              </button>
            </form>
          )}

          {/* FRIENDLY EMPTY PIPELINE CALLOUT CARD */}
          {emptyPipeline && (
            <div className="mb-8 rounded-xl border border-[#e4e2db] bg-white p-6 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF0ED] text-[#B5533C] mb-3">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                No Saved Applications Found
              </h3>
              <p className="mt-2 text-xs text-[#6b6f6b] max-w-md mx-auto leading-relaxed">
                To batch score your resume against saved applications, add applications to your pipeline first or browse live listings in Discover Jobs.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/discover"
                  className="rounded-md bg-[#B8860B] px-4 py-2 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition"
                >
                  🔍 Discover Live Jobs
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-md border border-[#e4e2db] bg-white px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#1B1D1B] hover:bg-[#FAFAF7] transition"
                >
                  📋 Application Dashboard
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="rounded-md bg-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wider text-white hover:bg-black transition"
                  >
                    🔑 Log In / Register
                  </Link>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-md border border-[#B5533C]/30 bg-[#FAF0ED] px-4 py-3 text-sm text-[#B5533C]">
              {error}
            </div>
          )}

          {/* SINGLE MATCH RESULT DISPLAY */}
          {singleResult && (
            <div id="single-result" className="rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs space-y-4">
              {(() => {
                const t = tier(singleResult.match_score);
                return (
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e4e2db] pb-4">
                      <div>
                        <h3 className="font-display text-xl font-bold text-[#1B1D1B]">
                          Match Compatibility Analysis
                        </h3>
                        <p className="text-xs text-[#6b6f6b]">TF-IDF Cosine Similarity Engine</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-mono text-3xl font-bold ${t.color}`}>
                          {singleResult.match_score.toFixed(1)}%
                        </p>
                        <p className="font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                          {t.label}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EBEAE5]">
                      <div
                        className={`h-full ${t.bar}`}
                        style={{ width: `${Math.min(singleResult.match_score, 100)}%` }}
                      />
                    </div>

                    {singleResult.matched_keywords.length > 0 && (
                      <div className="mt-5">
                        <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                          Matched Keywords ({singleResult.matched_keywords.length})
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {singleResult.matched_keywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded bg-[#EAF3F2] px-2.5 py-1 font-mono text-xs font-semibold text-[#2F6F6B]"
                            >
                              ✓ {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {singleResult.missing_keywords.length > 0 && (
                      <div className="mt-4">
                        <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                          Missing / Gap Skill Keywords ({singleResult.missing_keywords.length})
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {singleResult.missing_keywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded bg-[#FAF0ED] px-2.5 py-1 font-mono text-xs font-semibold text-[#B5533C]"
                            >
                              ! {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* BATCH MATCH RESULTS LIST */}
          {batchResults && (
            <div id="results" className="space-y-4 scroll-mt-8">
              <p className="font-mono text-xs uppercase tracking-widest text-[#2F6F6B]">
                ✓ {batchResults.length} application{batchResults.length !== 1 ? "s" : ""}{" "}
                ranked
              </p>
              {batchResults.map((r) => {
                const t = tier(r.match_score);
                return (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                          {r.company}
                        </h3>
                        <p className="text-xs text-[#6b6f6b]">{r.role}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-mono text-2xl font-bold ${t.color}`}>
                          {r.match_score.toFixed(1)}%
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-wide text-[#6b6f6b]">
                          {t.label}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EBEAE5]">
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
                              className="rounded bg-[#EAF3F2] px-2 py-0.5 font-mono text-xs text-[#2F6F6B]"
                            >
                              ✓ {kw}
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
                              className="rounded bg-[#FAF0ED] px-2 py-0.5 font-mono text-xs text-[#B5533C]"
                            >
                              ! {kw}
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

      <Footer />
    </div>
  );
}