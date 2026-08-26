const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("job_match_token");
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("job_match_token", token);
  } else {
    localStorage.removeItem("job_match_token");
  }
}

function getHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
}

// ---- Auth Types & Functions ----

export type User = {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export async function registerUser(
  email: string,
  password: string,
  full_name: string = ""
): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Registration failed");
  }
  const data: AuthResponse = await res.json();
  setToken(data.access_token);
  return data;
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Invalid email or password");
  }
  const data: AuthResponse = await res.json();
  setToken(data.access_token);
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;

  const res = await fetch(`${API_URL}/auth/me`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    setToken(null);
    return null;
  }
  return res.json();
}

export function logoutUser() {
  setToken(null);
}

// ---- Applications ----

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
  const res = await fetch(`${API_URL}/applications`, {
    cache: "no-store",
    headers: getHeaders(),
  });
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
    headers: getHeaders(),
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
    {
      method: "PATCH",
      headers: getHeaders(),
    }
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
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to edit application");
  return res.json();
}

export async function deleteApplication(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/applications/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete application");
}

// ---- Profile & CV Parsing ----

export type Profile = {
  resume_text: string;
  updated_at: string;
};

export type CVParsedResponse = {
  filename: string;
  raw_text: string;
  structured: {
    fullName: string;
    professionalTitle: string;
    summary: string;
    skills: string[];
    experience: string;
    education: string;
    rawText: string;
  };
};

export async function getProfile(): Promise<Profile | null> {
  const res = await fetch(`${API_URL}/profile`, {
    cache: "no-store",
    headers: getHeaders(),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export async function saveProfile(resume_text: string): Promise<Profile> {
  const res = await fetch(`${API_URL}/profile`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ resume_text }),
  });
  if (!res.ok) throw new Error("Failed to save profile");
  return res.json();
}

export async function uploadCVFile(file: File): Promise<CVParsedResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const token = getToken();
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch(`${API_URL}/profile/upload-cv`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Failed to upload and parse CV file.");
  }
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
    headers: getHeaders(),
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
    headers: getHeaders(),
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
  category?: string;
  url: string;
  candidate_required_location?: string;
  job_type?: string;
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
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Failed to discover jobs");
  return res.json();
}