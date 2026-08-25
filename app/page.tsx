"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Application,
  getApplications,
  createApplication,
  updateApplicationStatus,
  editApplication,
  deleteApplication,
} from "@/lib/api";

const STATUS_OPTIONS = ["applied", "interviewing", "stuck", "rejected", "offer"];

const STATUS_STYLES: Record<string, string> = {
  applied: "bg-[#eef0e4] text-[#4a4f3f]",
  interviewing: "bg-[#fdf3e0] text-[#8a5a00]",
  stuck: "bg-[#f2ede4] text-[#7a6a4a]",
  rejected: "bg-[#faf0ed] text-[#b5533c]",
  offer: "bg-[#eaf3f2] text-[#2f6f6b]",
};

export default function DashboardPage() {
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
    loadApplications();
  }, []);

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

  return (
    <main className="min-h-screen bg-[#FAFAF7] px-6 py-14">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-end justify-between border-b border-[#e4e2db] pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#6b6f6b]">
              Job Match Tracker
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#1B1D1B]">
              Applications
            </h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/profile"
              className="rounded-md border border-[#e4e2db] px-4 py-2 font-mono text-xs uppercase tracking-wide text-[#1B1D1B] hover:bg-white transition"
            >
              Profile
            </Link>
            <Link
              href="/discover"
              className="rounded-md border border-[#e4e2db] px-4 py-2 font-mono text-xs uppercase tracking-wide text-[#1B1D1B] hover:bg-white transition"
            >
              Discover
            </Link>
            <Link
              href="/match"
              className="rounded-md border border-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-[#1B1D1B] hover:bg-[#1B1D1B] hover:text-white transition"
            >
              Match Resume
            </Link>
            <button
              onClick={() => setShowForm((s) => !s)}
              className="rounded-md bg-[#B8860B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-[#96700a] transition"
            >
              {showForm ? "Cancel" : "+ Add"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-md border border-[#B5533C]/30 bg-[#faf0ed] px-4 py-3 text-sm text-[#B5533C]">
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 rounded-lg border border-[#e4e2db] bg-white p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                  Company
                </label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                  placeholder="Google"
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
                  placeholder="Backend Engineer"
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
                placeholder="Paste the posting text here..."
                required
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 rounded-md bg-[#1B1D1B] px-4 py-2 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
            >
              {submitting ? "Saving..." : "Save"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="font-mono text-sm text-[#6b6f6b]">Loading...</p>
        ) : applications.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#e4e2db] px-6 py-16 text-center">
            <p className="font-mono text-sm text-[#6b6f6b]">
              Nothing tracked yet. Add your first application.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#e4e2db] border-t border-[#e4e2db]">
            {applications.map((app) => (
              <div key={app.id} className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display font-semibold text-[#1B1D1B]">
                      {app.company}
                    </p>
                    <p className="text-sm text-[#6b6f6b]">{app.role}</p>
                  </div>
                  <div className="flex items-center gap-2">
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
                      title="Notes"
                    >
                      {editingId === app.id ? "close" : "notes"}
                    </button>
                    <button
                      onClick={() => handleDelete(app.id, app.company)}
                      className="font-mono text-xs text-[#B5533C] hover:text-[#8a3d2b]"
                      title="Delete"
                    >
                      delete
                    </button>
                  </div>
                </div>

                {editingId === app.id && (
                  <div className="mt-3 rounded-md border border-[#e4e2db] bg-white p-4">
                    <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                      Notes
                    </label>
                    <textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      rows={3}
                      className="w-full rounded-md border border-[#e4e2db] px-3 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                      placeholder="Recruiter said 2 weeks, interview scheduled..."
                    />
                    <button
                      onClick={() => handleSaveNotes(app.id)}
                      disabled={savingEdit}
                      className="mt-2 rounded-md bg-[#1B1D1B] px-3 py-1.5 font-mono text-xs uppercase tracking-wide text-white hover:bg-black disabled:opacity-50 transition"
                    >
                      {savingEdit ? "Saving..." : "Save notes"}
                    </button>
                  </div>
                )}

                {app.notes && editingId !== app.id && (
                  <p className="mt-1.5 text-xs text-[#6b6f6b] italic">
                    {app.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}