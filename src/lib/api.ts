import type {
  HeritageStory,
  MasjidComment,
  MasjidRecord,
  PulseReport,
  RecordStatus,
  VoiceRoll,
} from "@/lib/types";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchMasjids(opts?: { status?: string; q?: string; featured?: boolean }) {
  const params = new URLSearchParams();
  if (opts?.status) params.set("status", opts.status);
  if (opts?.q) params.set("q", opts.q);
  if (opts?.featured) params.set("featured", "true");
  const query = params.toString();
  return getJson<MasjidRecord[]>(`/api/masjids${query ? `?${query}` : ""}`);
}

export function fetchMasjid(slug: string) {
  return getJson<MasjidRecord>(`/api/masjids/${slug}`);
}

export function fetchStats() {
  return getJson<{ total: number; demolished: number; atRisk: number; stays: number; states: number }>(
    "/api/masjids/stats"
  );
}

export function fetchPulse() {
  return getJson<PulseReport[]>("/api/masjids/pulse");
}

export function fetchHeritage() {
  return getJson<HeritageStory[]>("/api/heritage");
}

export function fetchHeritageStory(slug: string) {
  return getJson<HeritageStory>(`/api/heritage/${slug}`);
}

export async function submitMasjid(input: {
  name: string;
  city: string;
  district: string;
  state: string;
  status: RecordStatus;
  yearBuilt: string;
  summary: string;
  sourceUrl: string;
  submitterName: string;
  submitterEmail: string;
}) {
  const res = await fetch(`${API}/api/masjids`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "Submit failed");
  }
  return res.json() as Promise<MasjidRecord>;
}

export function fetchComments(slug: string) {
  return getJson<MasjidComment[]>(`/api/masjids/${slug}/comments`);
}

export async function postComment(slug: string, input: { name: string; body: string }) {
  const res = await fetch(`${API}/api/masjids/${slug}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "Could not post comment");
  }
  return res.json() as Promise<MasjidComment>;
}

export function fetchVoices() {
  return getJson<VoiceRoll>("/api/voices");
}

export async function registerVoice(input: {
  name: string;
  country: string;
  email: string;
  phone?: string;
  note?: string;
}) {
  const res = await fetch(`${API}/api/voices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "Could not register");
  }
  return res.json() as Promise<{ ok: boolean; count: number }>;
}
