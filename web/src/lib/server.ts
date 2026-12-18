// Server-side data fetching for server components (SEO pages). Always dynamic so builds never need the API.
const API = process.env.API_URL || "http://localhost:4000";

export async function serverGet<T>(path: string, fallback: T): Promise<{ data: T; meta?: any; ok: boolean }> {
  try {
    const res = await fetch(`${API}/api/v1${path}`, { cache: "no-store" });
    if (!res.ok) return { data: fallback, ok: false };
    const json = await res.json();
    return { data: json.data as T, meta: json.meta, ok: true };
  } catch {
    return { data: fallback, ok: false };
  }
}
