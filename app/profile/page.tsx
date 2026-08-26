"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getProfile, saveProfile, uploadCVFile } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface ExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  gradYear: string;
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [viewMode, setViewMode] = useState<"view" | "edit" | "upload" | "paste">("view");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State matching "Craft Your Story" Stitch design
  const [fullName, setFullName] = useState("Elena Rostova");
  const [professionalTitle, setProfessionalTitle] = useState("Senior Product Designer");
  const [email, setEmail] = useState("elena.r@example.com");
  const [phone, setPhone] = useState("+1 (555) 000-0000");
  const [website, setWebsite] = useState("elenarostova.design");
  const [location, setLocation] = useState("New York, NY");
  const [summary, setSummary] = useState(
    "Product Designer specializing in complex systems and editorial interfaces. Transforming structural data into quiet, high-signal user experiences."
  );

  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    {
      id: "1",
      jobTitle: "Lead Product Designer",
      company: "Artemis Financial",
      startDate: "2021",
      endDate: "Present",
      description:
        "Led the redesign of the core trading terminal, reducing visual noise by 40% while increasing data density. Established a comprehensive design system utilized by 12 cross-functional teams.",
    },
    {
      id: "2",
      jobTitle: "Senior UX Designer",
      company: "Kinetix Data",
      startDate: "2018",
      endDate: "2021",
      description:
        "Architected the user experience for a new analytics dashboard, focusing on clarity and editorial layout principles.",
    },
  ]);

  const [educations, setEducations] = useState<EducationItem[]>([
    {
      id: "1",
      degree: "BFA Interaction Design",
      institution: "Parsons School of Design",
      gradYear: "2014 - 2018",
    },
  ]);

  const [skillsList, setSkillsList] = useState<string[]>([
    "Product Design",
    "User Research",
    "Prototyping",
    "Systems Design",
    "Typography",
    "Figma",
    "HTML/CSS",
  ]);
  const [newSkill, setNewSkill] = useState("");

  const [rawText, setRawText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  // Load saved profile on mount
  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (profile && profile.resume_text) {
          setRawText(profile.resume_text);
          setSavedAt(profile.updated_at);
          parseExistingTextIntoForm(profile.resume_text);
          setViewMode("view");
        } else {
          setViewMode("edit");
        }
      })
      .catch(() => setError("Couldn't load your profile."))
      .finally(() => setLoading(false));
  }, []);

  function parseExistingTextIntoForm(text: string) {
    if (!text.trim()) return;
    // Attempt basic extraction if structured fields are blank
    if (text.includes("NAME & ROLE:")) {
      const line = text.split("\n")[0];
      const match = line.replace("NAME & ROLE:", "").split("-");
      if (match[0]) setFullName(match[0].trim());
      if (match[1]) setProfessionalTitle(match[1].trim());
    }
  }

  function compileResumeText(): string {
    const expText = experiences
      .map(
        (e) =>
          `Role: ${e.jobTitle} at ${e.company} (${e.startDate} - ${e.endDate})\n${e.description}`
      )
      .join("\n\n");

    const eduText = educations
      .map((ed) => `${ed.degree} - ${ed.institution} (${ed.gradYear})`)
      .join("\n");

    return [
      `NAME & ROLE: ${fullName} - ${professionalTitle}`,
      `CONTACT: Location: ${location} | Email: ${email} | Phone: ${phone} | Portfolio: ${website}`,
      `PROFESSIONAL SUMMARY:\n${summary}`,
      `EXPERTISE / SKILLS:\n${skillsList.join(", ")}`,
      `EXPERIENCE:\n${expText}`,
      `EDUCATION:\n${eduText}`,
    ].join("\n\n");
  }

  async function handleSaveResume(customText?: string) {
    const finalContent = customText || compileResumeText();
    if (!finalContent.trim()) return;

    setSaving(true);
    setError(null);
    setShowConfirm(false);
    try {
      const profile = await saveProfile(finalContent);
      setRawText(profile.resume_text);
      setSavedAt(profile.updated_at);
      setShowConfirm(true);
      setViewMode("view");
      setTimeout(() => setShowConfirm(false), 3000);
    } catch (err) {
      setError("Couldn't save your resume. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function addExperience() {
    setExperiences((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        jobTitle: "",
        company: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  }

  function removeExperience(id: string) {
    setExperiences((prev) => prev.filter((item) => item.id !== id));
  }

  function addEducation() {
    setEducations((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        degree: "",
        institution: "",
        gradYear: "",
      },
    ]);
  }

  function removeEducation(id: string) {
    setEducations((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddSkill() {
    if (!newSkill.trim()) return;
    if (!skillsList.includes(newSkill.trim())) {
      setSkillsList((prev) => [...prev, newSkill.trim()]);
    }
    setNewSkill("");
  }

  function removeSkill(skillToRemove: string) {
    setSkillsList((prev) => prev.filter((s) => s !== skillToRemove));
  }

  const [uploading, setUploading] = useState(false);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setUploading(true);
    setError(null);
    try {
      const res = await uploadCVFile(file);
      setRawText(res.raw_text);
      if (res.structured) {
        if (res.structured.fullName) setFullName(res.structured.fullName);
        if (res.structured.professionalTitle) setProfessionalTitle(res.structured.professionalTitle);
        if (res.structured.summary) setSummary(res.structured.summary);
        if (res.structured.skills && res.structured.skills.length > 0) {
          setSkillsList(res.structured.skills);
        }
      }
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 4000);
    } catch (err: any) {
      setError(err?.message || "Could not parse file automatically.");
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) setRawText(text);
      };
      reader.readAsText(file);
    } finally {
      setUploading(false);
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1B1D1B]">
              Account Required for Resume Profile
            </h2>
            <p className="text-xs text-[#6b6f6b] leading-relaxed">
              Your resume profile is saved securely to your personal account. Please log in or create a free account to build, upload, and save your CV.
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
          {/* Sub-Header Navigation Tabs */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e4e2db] pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode("view")}
                className={`font-mono text-xs uppercase tracking-wider transition ${
                  viewMode === "view"
                    ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                    : "text-[#6b6f6b] hover:text-[#1B1D1B]"
                }`}
              >
                📄 Saved Resume
              </button>
              <button
                onClick={() => setViewMode("edit")}
                className={`font-mono text-xs uppercase tracking-wider transition ${
                  viewMode === "edit"
                    ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                    : "text-[#6b6f6b] hover:text-[#1B1D1B]"
                }`}
              >
                ✍️ Edit Builder
              </button>
              <button
                onClick={() => setViewMode("upload")}
                className={`font-mono text-xs uppercase tracking-wider transition ${
                  viewMode === "upload"
                    ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                    : "text-[#6b6f6b] hover:text-[#1B1D1B]"
                }`}
              >
                📁 Upload File
              </button>
              <button
                onClick={() => setViewMode("paste")}
                className={`font-mono text-xs uppercase tracking-wider transition ${
                  viewMode === "paste"
                    ? "font-bold text-[#1B1D1B] border-b-2 border-[#B8860B] pb-1"
                    : "text-[#6b6f6b] hover:text-[#1B1D1B]"
                }`}
              >
                📜 Raw Text
              </button>
            </div>

            {viewMode === "view" && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="font-mono text-xs text-[#6b6f6b] hover:text-[#1B1D1B]"
                >
                  📥 Download PDF
                </button>
                <button
                  onClick={() => setViewMode("edit")}
                  className="rounded-md bg-[#B8860B] px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition"
                >
                  ✏️ Edit Resume
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <p className="font-mono text-sm text-[#6b6f6b]">Loading resume...</p>
          ) : (
            <div>
              {/* ========================================================= */}
              {/* MODE 1: SAVED RESUME DESKTOP VIEW (Matching Image 4)       */}
              {/* ========================================================= */}
              {viewMode === "view" && (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-[#1B1D1B]">
                      {professionalTitle || "Senior Product Designer"}
                    </h2>
                    {savedAt && (
                      <p className="font-mono text-xs text-[#6b6f6b]">
                        Last updated {new Date(savedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {/* Main Resume Document Display Box */}
                  <div className="rounded-xl border border-[#e4e2db] bg-white p-8 md:p-12 shadow-sm">
                    {/* Document Header */}
                    <div className="border-b border-[#e4e2db] pb-6 mb-8">
                      <h1 className="font-display text-4xl font-bold text-[#1B1D1B]">
                        {fullName || "Elena Rostova"}
                      </h1>
                      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#6b6f6b]">
                        {summary ||
                          "Product Designer specializing in complex systems and editorial interfaces. Transforming structural data into quiet, high-signal user experiences."}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-4 font-mono text-[11px] text-[#6b6f6b]">
                        <span>📍 {location}</span>
                        <span>✉️ {email}</span>
                        {website && <span>🌐 {website}</span>}
                      </div>
                    </div>

                    {/* Document 2-Column Grid */}
                    <div className="grid gap-10 md:grid-cols-3">
                      {/* Left 2 Columns: Experience */}
                      <div className="md:col-span-2 space-y-6">
                        <h3 className="font-display text-lg font-bold text-[#1B1D1B] border-b border-[#e4e2db] pb-2">
                          Experience
                        </h3>
                        {experiences.map((exp) => (
                          <div key={exp.id} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-display font-bold text-[#1B1D1B]">
                                {exp.jobTitle || "Lead Product Designer"}
                              </h4>
                              <span className="font-mono text-[11px] text-[#6b6f6b]">
                                {exp.startDate} – {exp.endDate}
                              </span>
                            </div>
                            <p className="font-mono text-xs font-semibold text-[#B8860B]">
                              {exp.company}
                            </p>
                            <p className="text-xs leading-relaxed text-[#6b6f6b] pt-1">
                              {exp.description}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Right Column: Expertise & Education */}
                      <div className="space-y-8">
                        {/* Expertise / Skills */}
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#1B1D1B] border-b border-[#e4e2db] pb-2 mb-3">
                            Expertise
                          </h3>
                          <div className="flex flex-wrap gap-1.5">
                            {skillsList.map((sk) => (
                              <span
                                key={sk}
                                className="rounded bg-[#FAFAF7] border border-[#e4e2db] px-2.5 py-1 font-mono text-xs text-[#1B1D1B]"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Education */}
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#1B1D1B] border-b border-[#e4e2db] pb-2 mb-3">
                            Education
                          </h3>
                          {educations.map((edu) => (
                            <div key={edu.id} className="space-y-0.5">
                              <h4 className="font-display text-xs font-bold text-[#1B1D1B]">
                                {edu.degree}
                              </h4>
                              <p className="text-xs text-[#6b6f6b]">
                                {edu.institution}
                              </p>
                              <p className="font-mono text-[10px] text-[#6b6f6b]">
                                {edu.gradYear}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* MODE 2: CRAFT YOUR STORY EDIT BUILDER (Matching Images 1,2,3)*/}
              {/* ========================================================= */}
              {viewMode === "edit" && (
                <div>
                  <div className="mb-8">
                    <h1 className="font-display text-3xl font-bold tracking-tight text-[#1B1D1B]">
                      Craft Your Story
                    </h1>
                    <p className="mt-2 text-sm text-[#6b6f6b]">
                      Use this centralized workspace to build a clear, impactful resume. We recommend focusing on high-signal accomplishments.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveResume();
                    }}
                    className="space-y-10"
                  >
                    {/* SECTION 1: Personal Information */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#1B1D1B]" />
                        <h2 className="font-display text-lg font-bold text-[#1B1D1B]">
                          Personal Information
                        </h2>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                            Full Name
                          </label>
                          <input
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Jane Doe"
                            className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                            Professional Title
                          </label>
                          <input
                            value={professionalTitle}
                            onChange={(e) => setProfessionalTitle(e.target.value)}
                            placeholder="e.g. Senior Architect"
                            className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="hello@example.com"
                            className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                            Phone Number
                          </label>
                          <input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+1 (555) 000-0000"
                            className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                          Website / Portfolio
                        </label>
                        <input
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* SECTION 2: Professional Summary */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-t border-[#e4e2db] pt-6">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#1B1D1B]" />
                          <h2 className="font-display text-lg font-bold text-[#1B1D1B]">
                            Professional Summary
                          </h2>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                          MAX 300 WORDS
                        </span>
                      </div>

                      <div>
                        <textarea
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          rows={4}
                          placeholder="Briefly describe your professional background and core philosophy..."
                          className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* SECTION 3: Experience */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-t border-[#e4e2db] pt-6">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#1B1D1B]" />
                          <h2 className="font-display text-lg font-bold text-[#1B1D1B]">
                            Experience
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={addExperience}
                          className="font-mono text-xs uppercase tracking-wider text-[#B8860B] hover:underline"
                        >
                          + ADD ROLE
                        </button>
                      </div>

                      {experiences.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="rounded-xl border border-[#e4e2db] bg-white p-6 space-y-4"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                              Role #{idx + 1}
                            </span>
                            {experiences.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeExperience(exp.id)}
                                className="font-mono text-xs text-[#B5533C]"
                              >
                                remove
                              </button>
                            )}
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                Job Title
                              </label>
                              <input
                                value={exp.jobTitle}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExperiences((prev) =>
                                    prev.map((i) =>
                                      i.id === exp.id ? { ...i, jobTitle: val } : i
                                    )
                                  );
                                }}
                                placeholder="Lead Designer"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                Company
                              </label>
                              <input
                                value={exp.company}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExperiences((prev) =>
                                    prev.map((i) =>
                                      i.id === exp.id ? { ...i, company: val } : i
                                    )
                                  );
                                }}
                                placeholder="Studio N"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                Start Date
                              </label>
                              <input
                                value={exp.startDate}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExperiences((prev) =>
                                    prev.map((i) =>
                                      i.id === exp.id ? { ...i, startDate: val } : i
                                    )
                                  );
                                }}
                                placeholder="January 2020"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                End Date
                              </label>
                              <input
                                value={exp.endDate}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExperiences((prev) =>
                                    prev.map((i) =>
                                      i.id === exp.id ? { ...i, endDate: val } : i
                                    )
                                  );
                                }}
                                placeholder="Present or End Date"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                              Description
                            </label>
                            <textarea
                              value={exp.description}
                              onChange={(e) => {
                                const val = e.target.value;
                                setExperiences((prev) =>
                                  prev.map((i) =>
                                    i.id === exp.id ? { ...i, description: val } : i
                                  )
                                );
                              }}
                              rows={3}
                              placeholder="Led a team of 5 designers to overhaul core product experience..."
                              className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SECTION 4: Education */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-t border-[#e4e2db] pt-6">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#1B1D1B]" />
                          <h2 className="font-display text-lg font-bold text-[#1B1D1B]">
                            Education
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={addEducation}
                          className="font-mono text-xs uppercase tracking-wider text-[#B8860B] hover:underline"
                        >
                          + ADD EDUCATION
                        </button>
                      </div>

                      {educations.map((edu, idx) => (
                        <div
                          key={edu.id}
                          className="rounded-xl border border-[#e4e2db] bg-white p-6 space-y-4"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                              Education #{idx + 1}
                            </span>
                            {educations.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeEducation(edu.id)}
                                className="font-mono text-xs text-[#B5533C]"
                              >
                                remove
                              </button>
                            )}
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                Degree / Program
                              </label>
                              <input
                                value={edu.degree}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEducations((prev) =>
                                    prev.map((i) =>
                                      i.id === edu.id ? { ...i, degree: val } : i
                                    )
                                  );
                                }}
                                placeholder="e.g. Master of Architecture"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                                Institution
                              </label>
                              <input
                                value={edu.institution}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEducations((prev) =>
                                    prev.map((i) =>
                                      i.id === edu.id ? { ...i, institution: val } : i
                                    )
                                  );
                                }}
                                placeholder="e.g. University of Design"
                                className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                              Graduation Year
                            </label>
                            <input
                              value={edu.gradYear}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEducations((prev) =>
                                  prev.map((i) =>
                                    i.id === edu.id ? { ...i, gradYear: val } : i
                                  )
                                );
                              }}
                              placeholder="YYYY"
                              className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SECTION 5: Skills */}
                    <div className="space-y-4 border-t border-[#e4e2db] pt-6">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#1B1D1B]" />
                        <h2 className="font-display text-lg font-bold text-[#1B1D1B]">
                          Skills
                        </h2>
                      </div>

                      <div className="flex gap-2">
                        <input
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddSkill();
                            }
                          }}
                          placeholder="Add a skill (e.g. Figma, Python, Strategic Planning)"
                          className="flex-1 rounded-md border border-[#e4e2db] px-3.5 py-2 text-sm focus:border-[#B8860B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddSkill}
                          className="rounded-md border border-[#e4e2db] bg-[#FAFAF7] px-4 py-2 font-mono text-base font-bold text-[#1B1D1B] hover:bg-[#e4e2db]"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        {skillsList.map((sk) => (
                          <span
                            key={sk}
                            className="inline-flex items-center gap-2 rounded bg-[#F4F3EE] px-3 py-1 font-mono text-xs text-[#1B1D1B]"
                          >
                            {sk}
                            <button
                              type="button"
                              onClick={() => removeSkill(sk)}
                              className="text-[#6b6f6b] hover:text-[#B5533C]"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end pt-4">
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 rounded-md bg-[#B8860B] px-8 py-3 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition shadow-md"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        <span>{saving ? "Saving..." : "SAVE RESUME"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ========================================================= */}
              {/* MODE 3: FILE UPLOAD                                       */}
              {/* ========================================================= */}
              {viewMode === "upload" && (
                <div className="space-y-4 text-center py-12 rounded-xl border border-[#e4e2db] bg-white p-8">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAFAF7] border border-dashed border-[#e4e2db] text-[#B8860B]">
                    <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 0115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1B1D1B]">
                    Upload Resume File
                  </h3>
                  <p className="text-xs text-[#6b6f6b] max-w-sm mx-auto">
                    Select a file (.txt, .md, .pdf) to import text into your resume profile.
                  </p>
                  <input
                    type="file"
                    accept=".txt,.md,.pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="resume-file"
                  />
                  <label
                    htmlFor="resume-file"
                    className="inline-block cursor-pointer rounded-md bg-[#B8860B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition"
                  >
                    Browse Files
                  </label>
                  {fileName && (
                    <p className="font-mono text-xs text-[#2F6F6B]">Loaded: {fileName}</p>
                  )}
                  {rawText && (
                    <div className="mt-6 text-left border-t border-[#e4e2db] pt-4">
                      <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                        Extracted Resume Content
                      </label>
                      <textarea
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        rows={8}
                        className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2 text-xs font-mono"
                      />
                      <button
                        onClick={() => handleSaveResume(rawText)}
                        disabled={saving}
                        className="mt-3 rounded-md bg-[#1B1D1B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-black transition"
                      >
                        {saving ? "Saving..." : "Save Imported Resume"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* MODE 4: RAW TEXT PASTE                                   */}
              {/* ========================================================= */}
              {viewMode === "paste" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveResume(rawText);
                  }}
                  className="rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs"
                >
                  <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-[#6b6f6b]">
                    Paste Raw Resume Content
                  </label>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    rows={14}
                    className="w-full rounded-md border border-[#e4e2db] px-3.5 py-2.5 text-sm focus:border-[#B8860B] focus:outline-none"
                    placeholder="Paste full text..."
                  />
                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving || !rawText.trim()}
                      className="rounded-md bg-[#1B1D1B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-black disabled:opacity-50 transition"
                    >
                      {saving ? "Saving..." : "Save Raw Resume Text"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {showConfirm && (
            <div className="mt-4 rounded-md bg-[#EAF3F2] p-3 font-mono text-xs font-semibold text-[#2F6F6B] text-center">
              ✓ Resume saved successfully!
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-md border border-[#B5533C]/30 bg-[#FAF0ED] px-4 py-3 text-sm text-[#B5533C]">
              {error}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}