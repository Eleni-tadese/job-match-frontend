"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProfile, saveProfile } from "@/lib/api";

export default function ProfilePage() {
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (profile) {
          setResumeText(profile.resume_text);
          setSavedAt(profile.updated_at);
        }
      })
      .catch(() => setError("Couldn't load your profile."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setShowConfirm(false);
    try {
      const profile = await saveProfile(resumeText);
      setSavedAt(profile.updated_at);
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
    } catch (err) {
      setError("Couldn't save your resume. Try again.");
    } finally {
      setSaving(false);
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
            Profile
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#1B1D1B]">
            Your resume
          </h1>
          <p className="mt-2 text-sm text-[#6b6f6b]">
            Save it once, and Resume Matcher will use it automatically.
          </p>
        </div>

        {loading ? (
          <p className="font-mono text-sm text-[#6b6f6b]">Loading...</p>
        ) : (
          <form
            onSubmit={handleSave}
            className="rounded-lg border border-[#e4e2db] bg-white p-6"
          >
            <textarea
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                setShowConfirm(false);
              }}
              rows={14}
              className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
              placeholder="Paste your resume text here..."
            />
            <div className="mt-4 flex items-center justify-between">
              <button
                type="submit"
                disabled={saving || !resumeText.trim()}
                className="rounded-md bg-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
              >
                {saving ? "Saving..." : "Save resume"}
              </button>

              {showConfirm && (
                <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2F6F6B]">
                  <span>✓</span> Saved successfully
                </p>
              )}

              {!showConfirm && savedAt && (
                <p className="font-mono text-xs text-[#6b6f6b]">
                  Last saved {new Date(savedAt).toLocaleString()}
                </p>
              )}
            </div>
          </form>
        )}

        {error && (
          <div className="mt-6 rounded-md border border-[#B5533C]/30 bg-[#faf0ed] px-4 py-3 text-sm text-[#B5533C]">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}