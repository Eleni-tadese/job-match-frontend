const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export type Application = {
  id: number;
  company: string;
  role: string;
  job_description: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export async function getApplications(): Promise<Application[]> {
  const res = await fetch(`${API_URL}/applications`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch applications");
  return res.json();
}

export async function createApplication(data: {
  company: string;
  role: string;
  job_description: string;
  status?: string;
  notes?: string;
}): Promise<Application> {
  const res = await fetch(`${API_URL}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create application");
  return res.json();
}

export async function updateApplicationStatus(
  id: number,
  status: string
): Promise<Application> {
  const res = await fetch(
    `${API_URL}/applications/${id}/status?status=${encodeURIComponent(status)}`,
    { method: "PATCH" }
  );
  if (!res.ok) throw new Error("Failed to update status");
  return res.json();
}

export async function editApplication(
  id: number,
  updates: Partial<{
    company: string;
    role: string;
    job_description: string;
    notes: string;
  }>
): Promise<Application> {
  const res = await fetch(`${API_URL}/applications/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to edit application");
  return res.json();
}

export async function deleteApplication(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/applications/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete application");
}

// ---- Profile ----

export type Profile = {
  resume_text: string;
  updated_at: string;
};

export async function getProfile(): Promise<Profile | null> {
  const res = await fetch(`${API_URL}/profile`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export async function saveProfile(resume_text: string): Promise<Profile> {
  const res = await fetch(`${API_URL}/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text }),
  });
  if (!res.ok) throw new Error("Failed to save profile");
  return res.json();
}

// ---- Matching ----

export type MatchResult = {
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
};

export async function matchResume(
  resume_text: string,
  job_description: string
): Promise<MatchResult> {
  const res = await fetch(`${API_URL}/match`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text, job_description }),
  });
  if (!res.ok) throw new Error("Failed to score match");
  return res.json();
}

export type BatchMatchResult = {
  id: number;
  company: string;
  role: string;
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
};

export async function batchMatchResume(
  resume_text: string
): Promise<BatchMatchResult[]> {
  const res = await fetch(`${API_URL}/applications/match-resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text }),
  });
  if (!res.ok) throw new Error("Failed to batch match");
  return res.json();
}

// ---- Discovery ----

export type DiscoveredJob = {
  id: number;
  title: string;
  company_name: string;
  category: string;
  url: string;
  description: string;
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
};

export async function discoverJobs(params: {
  search?: string;
  category?: string;
  limit?: number;
} = {}): Promise<DiscoveredJob[]> {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.category) qs.set("category", params.category);
  if (params.limit) qs.set("limit", String(params.limit));

  const res = await fetch(`${API_URL}/discover-jobs?${qs.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to discover jobs");
  return res.json();
}