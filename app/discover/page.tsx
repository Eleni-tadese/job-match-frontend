"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SkeletonLoader from "@/components/SkeletonLoader";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import { discoverJobs, createApplication, getProfile, DiscoveredJob } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type SortOption = "score_desc" | "recent" | "company";

function getMatchTier(score: number, hasProfile: boolean): { label: string; badgeColor: string; barColor: string } {
  if (!hasProfile || score === 0) {
    return { label: "LIVE LISTING", badgeColor: "text-[#6b6f6b] bg-[#F4F3EE]", barColor: "bg-[#6b6f6b]" };
  }
  if (score >= 40)
    return { label: "STRONG MATCH", badgeColor: "text-[#2F6F6B] bg-[#EAF3F2]", barColor: "bg-[#2F6F6B]" };
  if (score >= 15)
    return { label: "FAIR MATCH", badgeColor: "text-[#B8860B] bg-[#FFFDF7]", barColor: "bg-[#B8860B]" };
  return { label: "WEAK MATCH", badgeColor: "text-[#B5533C] bg-[#FAF0ED]", barColor: "bg-[#B5533C]" };
}

type SaveState = "idle" | "saving" | "saved" | "error";

export default function DiscoverPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("software-dev");
  const [locationFilter, setLocationFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("score_desc");
  const [limit, setLimit] = useState(20);

  const [jobs, setJobs] = useState<DiscoveredJob[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missingProfile, setMissingProfile] = useState(false);

  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  async function fetchJobs(customSearch?: string, customCategory?: string, customLimit?: number) {
    setLoading(true);
    setError(null);
    try {
      const results = await discoverJobs({
        search: customSearch !== undefined ? customSearch : (search.trim() || undefined),
        category: customCategory !== undefined ? customCategory : (category.trim() || undefined),
        limit: customLimit || limit,
      });

      // Filter by location if specified
      let filtered = results;
      if (locationFilter !== "all") {
        filtered = results.filter((j) =>
          (j.candidate_required_location || "")
            .toLowerCase()
            .includes(locationFilter.toLowerCase())
        );
      }

      // Sort results
      if (sortBy === "score_desc") {
        filtered.sort((a, b) => b.match_score - a.match_score);
      } else if (sortBy === "company") {
        filtered.sort((a, b) => a.company_name.localeCompare(b.company_name));
      }

      setJobs(filtered);
    } catch (err: any) {
      setError("ERR_API_TIMEOUT");
      setJobs(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (!profile || !profile.resume_text.trim()) {
          setMissingProfile(true);
        } else {
          setMissingProfile(false);
        }
      })
      .catch(() => {
        setMissingProfile(true);
      })
      .finally(() => {
        fetchJobs();
      });
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchJobs();
  }

  function handleClearFilters() {
    setSearch("");
    setCategory("");
    setLocationFilter("all");
    setSortBy("score_desc");
    fetchJobs("", "", 20);
  }

  async function handleSave(job: DiscoveredJob) {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    setSaveStates((s) => ({ ...s, [job.id]: "saving" }));
    try {
      await createApplication({
        company: job.company_name,
        role: job.title,
        job_description: job.description,
        status: "applied",
        notes: `Found via Discover · ${job.category || "Tech"} · ${job.url}`,
      });
      setSaveStates((s) => ({ ...s, [job.id]: "saved" }));
    } catch {
      setSaveStates((s) => ({ ...s, [job.id]: "error" }));
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1B1D1B]">
      <Header />

      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-6xl">
          {/* Missing Profile Warning Banner */}
          {missingProfile && (
            <div className="mb-10 rounded-xl border border-[#B8860B]/40 bg-[#FFFDF7] p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                    💡 Pre-Score Jobs Against Your Resume
                  </h3>
                  <p className="mt-1 text-xs text-[#6b6f6b]">
                    Save your resume text once in your profile, and our engine will score match percentages on every live listing automatically.
                  </p>
                </div>
                <Link
                  href="/profile"
                  className="shrink-0 rounded-md bg-[#B8860B] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition"
                >
                  Save Resume to Score Fit →
                </Link>
              </div>
            </div>
          )}

          {/* Login Prompt Modal for Guest Save Actions */}
          {showLoginPrompt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
              <div className="w-full max-w-md rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xl text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF3F2] text-[#2F6F6B]">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="font-display text-xl font-bold text-[#1B1D1B]">
                  Account Required to Save Applications
                </h3>
                <p className="text-xs text-[#6b6f6b] leading-relaxed">
                  Log in or create a free account to save live job listings to your personal application tracker pipeline.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => setShowLoginPrompt(false)}
                    className="rounded-md border border-[#e4e2db] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#6b6f6b] hover:text-[#1B1D1B]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => router.push("/login")}
                    className="rounded-md bg-[#B8860B] px-5 py-2 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a]"
                  >
                    Log In / Register →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#1B1D1B]">
              Discover Jobs
            </h1>
            <p className="mt-2 text-sm text-[#6b6f6b]">
              Browse live remote job listings pulled from top job boards.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <form
            onSubmit={handleSearchSubmit}
            className="mb-10 rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs"
          >
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-[#e4e2db]/60">
              {/* Category Dropdown */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                  }}
                  className="rounded-md border border-[#e4e2db] bg-[#FAFAF7] px-3.5 py-2 font-mono text-xs text-[#1B1D1B] focus:border-[#B8860B] focus:outline-none"
                >
                  <option value="software-dev">Category: Software Dev</option>
                  <option value="customer-support">Category: Support</option>
                  <option value="design">Category: Design</option>
                  <option value="marketing">Category: Marketing</option>
                  <option value="">All Categories</option>
                </select>

                {/* Location Filter */}
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="rounded-md border border-[#e4e2db] bg-[#FAFAF7] px-3.5 py-2 font-mono text-xs text-[#1B1D1B] focus:border-[#B8860B] focus:outline-none"
                >
                  <option value="all">All Locations</option>
                  <option value="worldwide">Worldwide / Remote</option>
                  <option value="usa">USA Only</option>
                  <option value="europe">Europe / EMEA</option>
                </select>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[#6b6f6b]">
                  Sort By:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-md border border-[#e4e2db] bg-[#FAFAF7] px-3.5 py-2 font-mono text-xs font-semibold text-[#1B1D1B] focus:border-[#B8860B] focus:outline-none"
                >
                  <option value="score_desc">Match Score (Highest)</option>
                  <option value="company">Company Name</option>
                </select>
              </div>
            </div>

            {/* Keyword Search Input Bar */}
            <div className="mt-4 flex gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or keyword (e.g. backend, react, designer, python)..."
                className="flex-1 rounded-md border border-[#e4e2db] px-4 py-2.5 text-sm focus:border-[#B8860B] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-[#1B1D1B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-black transition"
              >
                Search
              </button>
            </div>
          </form>

          {/* State Rendering */}
          {loading ? (
            <SkeletonLoader />
          ) : error ? (
            <ErrorState onRetry={() => fetchJobs()} />
          ) : jobs && jobs.length === 0 ? (
            <EmptyState
              searchQuery={search}
              categoryQuery={category}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <div>
              {/* Job Grid (2-column on desktop, 1-column on mobile) */}
              <div className="grid gap-6 md:grid-cols-2">
                {jobs?.map((job) => {
                  const tier = getMatchTier(job.match_score, !missingProfile);
                  const state = saveStates[job.id] ?? "idle";

                  return (
                    <div
                      key={job.id}
                      className="flex flex-col justify-between rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs hover:border-[#B8860B]/50 transition group"
                    >
                      <div>
                        {/* Company & Score */}
                        <div className="flex items-start justify-between gap-4">
                          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#6b6f6b]">
                            {job.company_name}
                          </p>
                          <div className="text-right">
                            <span
                              className={`inline-block rounded px-2.5 py-1 font-mono text-xs font-bold tracking-wider ${tier.badgeColor}`}
                            >
                              {!missingProfile && job.match_score > 0
                                ? `${job.match_score.toFixed(0)}% ${tier.label}`
                                : tier.label}
                            </span>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-[#1B1D1B] group-hover:text-[#B8860B] transition">
                          {job.title}
                        </h3>

                        {/* Metadata Tags */}
                        <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-[#6b6f6b]">
                          <span className="rounded bg-[#F4F3EE] px-2.5 py-0.5">
                            {job.candidate_required_location || "Remote"}
                          </span>
                          {job.job_type && (
                            <span className="rounded bg-[#F4F3EE] px-2.5 py-0.5 uppercase">
                              {job.job_type.replace("_", " ")}
                            </span>
                          )}
                        </div>

                        {/* Description Snippet */}
                        <p className="mt-4 text-xs leading-relaxed text-[#6b6f6b] line-clamp-3">
                          {job.description}
                        </p>

                        {/* Keyword Pills */}
                        {job.matched_keywords.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {job.matched_keywords.slice(0, 5).map((kw) => (
                              <span
                                key={kw}
                                className="rounded bg-[#EAF3F2] px-2 py-0.5 font-mono text-[10px] text-[#2F6F6B]"
                              >
                                ✓ {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Card Action Footer */}
                      <div className="mt-6 border-t border-[#e4e2db]/60 pt-4 flex items-center justify-between gap-4">
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-xs text-[#B8860B] hover:underline"
                        >
                          view listing ↗
                        </a>

                        <button
                          onClick={() => handleSave(job)}
                          disabled={state === "saving" || state === "saved"}
                          className={`rounded-md px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition disabled:opacity-80 ${
                            state === "saved"
                              ? "bg-[#EBEAE5] text-[#1B1D1B] font-semibold"
                              : "bg-[#B8860B] hover:bg-[#96700a] text-white shadow-xs"
                          }`}
                        >
                          {state === "idle" && "SAVE TO MY APPLICATIONS"}
                          {state === "saving" && "SAVING..."}
                          {state === "saved" && "✓ SAVED"}
                          {state === "error" && "RETRY SAVE"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Load More Pagination */}
              <div className="mt-12 text-center">
                <button
                  onClick={() => {
                    const newLimit = limit + 20;
                    setLimit(newLimit);
                    fetchJobs(undefined, undefined, newLimit);
                  }}
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#6b6f6b] hover:text-[#1B1D1B] transition"
                >
                  <span>LOAD ADDITIONAL ROLES</span>
                  <span>↓</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}