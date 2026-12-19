import { API_URL } from "./api";

// Server-side fetch for public pages (fresh data, no caching for the demo).
export async function getJSON<T>(path: string, fallback: T): Promise<T> {
  try {
    const r = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
    if (!r.ok) return fallback;
    return (await r.json()) as T;
  } catch {
    return fallback;
  }
}
