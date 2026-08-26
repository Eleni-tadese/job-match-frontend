"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Application,
  getApplications,
  createApplication,
  updateApplicationStatus,
  editApplication,
  deleteApplication,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

const STATUS_OPTIONS = ["applied", "interviewing", "stuck", "rejected", "offer"];

const STATUS_STYLES: Record<string, string> = {
  applied: "bg-[#eef0e4] text-[#4a4f3f]",
  interviewing: "bg-[#FFFDF7] text-[#8a5a00] border border-[#B8860B]/30",
  stuck: "bg-[#f2ede4] text-[#7a6a4a]",
  rejected: "bg-[#FAF0ED] text-[#B5533C]",
  offer: "bg-[#EAF3F2] text-[#2F6F6B]",
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  async function loadApplications() {
    setLoading(true);
    setError(null);
    try {
      const data = await getApplications();
      setApplications(data);
    } catch (err) {
      setError(
        "Couldn't reach the backend. Is it running at http://127.0.0.1:8000?"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadApplications();
    } else {
      setLoading(false);
    }
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim() || !jobDescription.trim()) return;

    setSubmitting(true);
    try {
      await createApplication({
        company: company.trim(),
        role: role.trim(),
        job_description: jobDescription.trim(),
      });
      setCompany("");
      setRole("");
      setJobDescription("");
      setShowForm(false);
      await loadApplications();
    } catch (err) {
      setError("Couldn't save the application. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: number, newStatus: string) {
    try {
      await updateApplicationStatus(id, newStatus);
      setApplications((prev) =>
        prev.map((app) =>
          app.id === id ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      setError("Couldn't update status. Try again.");
    }
  }

  function startEditing(app: Application) {
    setEditingId(app.id);
    setEditNotes(app.notes || "");
  }

  async function handleSaveNotes(id: number) {
    setSavingEdit(true);
    try {
      const updated = await editApplication(id, { notes: editNotes });
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? updated : app))
      );
      setEditingId(null);
    } catch (err) {
      setError("Couldn't save notes. Try again.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id: number, company: string) {
    if (!confirm(`Delete your ${company} application? This can't be undone.`))
      return;
    try {
      await deleteApplication(id);
      setApplications((prev) => prev.filter((app) => app.id !== id));
    } catch (err) {
      setError("Couldn't delete. Try again.");
    }
  }

  if (!authLoading && !user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1B1D1B]">
        <Header />
        <main className="flex-1 flex items-center justify-center px-6 py-16">
          <div className="w-full max-w-md rounded-xl border border-[#e4e2db] bg-white p-8 text-center shadow-xs space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFFDF7] border border-[#B8860B]/40 text-[#B8860B]">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1B1D1B]">
              Account Required for Dashboard
            </h2>
            <p className="text-xs text-[#6b6f6b] leading-relaxed">
              Your application tracking pipeline is password-protected and saved securely to your personal account.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/login"
                className="rounded-md bg-[#B8860B] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition"
              >
                Log In →
              </Link>
              <Link
                href="/register"
                className="rounded-md border border-[#e4e2db] bg-white px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#1B1D1B] hover:bg-[#FAFAF7] transition"
              >
                Register Free
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#1B1D1B]">
      <Header />

      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Header Bar */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e4e2db] pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#6b6f6b]">
                Pipeline Overview
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#1B1D1B] mt-1">
                Applications
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/discover"
                className="rounded-md border border-[#e4e2db] bg-white px-4 py-2 font-mono text-xs uppercase tracking-wide text-[#1B1D1B] hover:border-[#B8860B] transition"
              >
                Discover Jobs
              </Link>
              <button
                onClick={() => setShowForm((s) => !s)}
                className="rounded-md bg-[#B8860B] px-5 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-[#96700a] transition shadow-xs"
              >
                {showForm ? "Cancel" : "+ Add Application"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-md border border-[#B5533C]/30 bg-[#FAF0ED] px-4 py-3 text-sm text-[#B5533C]">
              {error}
            </div>
          )}

          {/* Add Form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="mb-10 rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs"
            >
              <h3 className="font-display text-lg font-bold text-[#1B1D1B] mb-4">
                Track New Application
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                    Company
                  </label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                    placeholder="e.g. Google"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                    Role
                  </label>
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                    placeholder="e.g. Backend Engineer"
                    required
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                  Job description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                  placeholder="Paste job posting text here..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="mt-4 rounded-md bg-[#1B1D1B] px-5 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
              >
                {submitting ? "Saving..." : "Save Application"}
              </button>
            </form>
          )}

          {/* List */}
          {loading ? (
            <p className="font-mono text-sm text-[#6b6f6b]">Loading pipeline...</p>
          ) : applications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#e4e2db] bg-white px-6 py-16 text-center">
              <p className="font-mono text-sm text-[#6b6f6b]">
                Nothing tracked yet. Add your first application or import one from Discover Jobs!
              </p>
              <Link
                href="/discover"
                className="mt-4 inline-block rounded-md bg-[#B8860B] px-5 py-2 font-mono text-xs uppercase text-white hover:bg-[#96700a] transition"
              >
                Explore Live Jobs →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#e4e2db] rounded-xl border border-[#e4e2db] bg-white shadow-xs">
              {applications.map((app) => (
                <div key={app.id} className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                        {app.company}
                      </h3>
                      <p className="text-xs text-[#6b6f6b]">{app.role}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app.id, e.target.value)
                        }
                        className={`rounded-md border-0 px-3 py-1.5 font-mono text-xs uppercase tracking-wide ${
                          STATUS_STYLES[app.status] || "bg-[#eee] text-[#333]"
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() =>
                          editingId === app.id
                            ? setEditingId(null)
                            : startEditing(app)
                        }
                        className="font-mono text-xs text-[#6b6f6b] hover:text-[#1B1D1B]"
                      >
                        {editingId === app.id ? "close" : "notes"}
                      </button>
                      <button
                        onClick={() => handleDelete(app.id, app.company)}
                        className="font-mono text-xs text-[#B5533C] hover:text-[#8a3d2b]"
                      >
                        delete
                      </button>
                    </div>
                  </div>

                  {editingId === app.id && (
                    <div className="mt-4 rounded-md border border-[#e4e2db] bg-[#FAFAF7] p-4">
                      <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                        Notes
                      </label>
                      <textarea
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        rows={3}
                        className="w-full rounded-md border border-[#e4e2db] bg-white px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                        placeholder="Recruiter update, interview scheduled..."
                      />
                      <button
                        onClick={() => handleSaveNotes(app.id)}
                        disabled={savingEdit}
                        className="mt-2 rounded-md bg-[#1B1D1B] px-4 py-1.5 font-mono text-xs uppercase text-white hover:bg-black transition"
                      >
                        {savingEdit ? "Saving..." : "Save notes"}
                      </button>
                    </div>
                  )}

                  {app.notes && editingId !== app.id && (
                    <p className="mt-3 text-xs text-[#6b6f6b] italic bg-[#FAFAF7] p-2.5 rounded border border-[#e4e2db]/60">
                      {app.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
