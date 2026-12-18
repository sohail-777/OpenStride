export class ApiClientError extends Error {
  status: number; code: string; details?: { path: string; message: string }[];
  constructor(status: number, message: string, code = "ERROR", details?: { path: string; message: string }[]) {
    super(message); this.status = status; this.code = code; this.details = details;
  }
}

type Opts = { method?: string; body?: unknown; query?: Record<string, string | number | boolean | undefined | null>; signal?: AbortSignal };
export type ApiResult<T> = { data: T; meta?: { page: number; limit: number; total: number; pages: number } };

const qs = (q?: Opts["query"]) => {
  if (!q) return "";
  const p = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : "";
};

let refreshing: Promise<boolean> | null = null;
async function tryRefresh() {
  if (!refreshing) refreshing = fetch("/api/v1/auth/refresh", { method: "POST", credentials: "include" }).then((r) => r.ok).catch(() => false).finally(() => { setTimeout(() => (refreshing = null), 500); });
  return refreshing;
}

async function raw<T>(path: string, opts: Opts = {}, retry = true): Promise<ApiResult<T>> {
  const res = await fetch(`/api/v1${path}${qs(opts.query)}`, {
    method: opts.method || "GET", credentials: "include", signal: opts.signal,
    headers: opts.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  let json: any = null;
  try { json = await res.json(); } catch { /* empty */ }
  if (res.status === 401 && retry && !path.startsWith("/auth/")) {
    if (await tryRefresh()) return raw<T>(path, opts, false);
  }
  if (!res.ok || !json?.success) {
    const e = json?.error;
    throw new ApiClientError(res.status, e?.message || "Something went wrong. Please try again.", e?.code, e?.details);
  }
  return { data: json.data as T, meta: json.meta };
}

export const api = {
  get: <T,>(path: string, query?: Opts["query"], signal?: AbortSignal) => raw<T>(path, { query, signal }).then((r) => r.data),
  getWithMeta: <T,>(path: string, query?: Opts["query"]) => raw<T>(path, { query }),
  post: <T,>(path: string, body?: unknown) => raw<T>(path, { method: "POST", body: body ?? {} }).then((r) => r.data),
  put: <T,>(path: string, body?: unknown) => raw<T>(path, { method: "PUT", body }).then((r) => r.data),
  patch: <T,>(path: string, body?: unknown) => raw<T>(path, { method: "PATCH", body }).then((r) => r.data),
  del: <T,>(path: string) => raw<T>(path, { method: "DELETE" }).then((r) => r.data),
};

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
