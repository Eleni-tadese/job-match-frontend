"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { discoverJobs, getProfile, DiscoveredJob } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function LandingPage() {
  const { user } = useAuth();
  const [topMatches, setTopMatches] = useState<DiscoveredJob[]>([]);
  const [hasProfile, setHasProfile] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(true);

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (profile && profile.resume_text.trim()) {
          setHasProfile(true);
        }
      })
      .catch(() => setHasProfile(false))
      .finally(() => {
        discoverJobs({ limit: 4 })
          .then((jobs) => setTopMatches(jobs.slice(0, 4)))
          .catch(() => setTopMatches([]))
          .finally(() => setLoadingMatches(false));
      });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1B1D1B]">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative border-b border-[#e4e2db] py-16 md:py-24">
          <div className="mx-auto max-w-5xl px-6 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B8860B]/30 bg-[#FFFDF7] px-4 py-1.5 font-mono text-xs text-[#B8860B] mb-6">
              <span className="h-2 w-2 rounded-full bg-[#B8860B] animate-pulse" />
              <span>AUTOMATIC REMOTE JOB MATCH ENGINE</span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#1B1D1B] leading-[1.1]">
              Know your match score <br className="hidden sm:inline" />
              <span className="text-[#B8860B]">before you click apply.</span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#6b6f6b]">
              Stop applying blind. CareerJournal automatically fetches live online remote jobs, scores them against your resume, and highlights your skill fit.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/discover"
                className="w-full sm:w-auto rounded-md bg-[#B8860B] px-8 py-3.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition shadow-md"
              >
                Explore Live Auto-Matched Jobs →
              </Link>
              {!user ? (
                <Link
                  href="/register"
                  className="w-full sm:w-auto rounded-md border border-[#1B1D1B] bg-white px-8 py-3.5 font-mono text-xs uppercase tracking-wider text-[#1B1D1B] hover:bg-[#1B1D1B] hover:text-white transition"
                >
                  Create Free Account
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="w-full sm:w-auto rounded-md border border-[#1B1D1B] bg-white px-8 py-3.5 font-mono text-xs uppercase tracking-wider text-[#1B1D1B] hover:bg-[#1B1D1B] hover:text-white transition"
                >
                  Update My Resume Profile
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Live Auto-Matched Remote Jobs Section */}
        <section className="py-16 bg-[#F4F3EE] border-b border-[#e4e2db]">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#2F6F6B]">
                  🔥 LIVE AUTOMATIC MATCHING
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1D1B] mt-1">
                  Top Remote Jobs Auto-Ranked For You
                </h2>
                <p className="mt-1 font-mono text-[11px] text-[#6b6f6b]">
                  Matched against your saved resume profile (<Link href="/profile" className="text-[#B8860B] underline">edit profile in /profile</Link>)
                </p>
              </div>
              <Link
                href="/discover"
                className="font-mono text-xs uppercase tracking-wider text-[#B8860B] hover:underline"
              >
                View all live listings →
              </Link>
            </div>

            {loadingMatches ? (
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-44 rounded-xl border border-[#e4e2db] bg-white p-6 animate-pulse" />
                ))}
              </div>
            ) : topMatches.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {topMatches.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs hover:border-[#B8860B]/50 transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#6b6f6b]">
                          {job.company_name}
                        </p>
                        <span className="rounded bg-[#EAF3F2] px-2.5 py-1 font-mono text-xs font-bold text-[#2F6F6B]">
                          {hasProfile && job.match_score > 0
                            ? `${job.match_score.toFixed(0)}% MATCH`
                            : "LIVE ROLE"}
                        </span>
                      </div>
                      <h3 className="font-display mt-2 text-xl font-bold text-[#1B1D1B]">
                        {job.title}
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-[#6b6f6b] line-clamp-2">
                        {job.description}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-[#e4e2db]/60 pt-4">
                      <span className="font-mono text-[11px] text-[#6b6f6b]">
                        📍 {job.candidate_required_location || "Remote"}
                      </span>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-xs text-[#B8860B] hover:underline"
                      >
                        apply on site ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#e4e2db] bg-white p-8 text-center">
                <p className="font-mono text-xs text-[#6b6f6b]">
                  Explore all live listings on the Discover Jobs page.
                </p>
                <Link
                  href="/discover"
                  className="mt-3 inline-block rounded-md bg-[#B8860B] px-5 py-2 font-mono text-xs uppercase text-white"
                >
                  Go to Discover Jobs
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center mb-12">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6b6f6b]">
                Engineered for Active Job Seekers
              </p>
              <h2 className="font-display text-3xl font-bold text-[#1B1D1B] mt-2">
                Everything you need to optimize your job hunt
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <div className="rounded-xl border border-[#e4e2db] bg-white p-8 shadow-xs">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FFFDF7] border border-[#B8860B]/30 text-[#B8860B] mb-6">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                  Pre-Scored Discovery
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6b6f6b]">
                  Live remote job listings pulled straight from online job boards, scored against your saved resume before you even click into a listing.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4e2db] bg-white p-8 shadow-xs">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF3F2] border border-[#2F6F6B]/30 text-[#2F6F6B] mb-6">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                  1-Click Application Save
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6b6f6b]">
                  Push discovered jobs straight into your tracked applications pipeline with one click — eliminating manual copy-pasting.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4e2db] bg-white p-8 shadow-xs">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FAF0ED] border border-[#B5533C]/30 text-[#B5533C] mb-6">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                  Structured CV & PDF Builder
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6b6f6b]">
                  Upload PDF/DOCX files to extract skills automatically or build your CV with our editorial builder and export clean PDFs.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}