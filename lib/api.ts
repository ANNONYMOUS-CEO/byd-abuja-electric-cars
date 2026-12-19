import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 20000 });

export function authed(token?: string | null) {
  return axios.create({
    baseURL: `${API_URL}/api`,
    timeout: 20000,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export function errMsg(e: any): string {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d) && d[0]?.msg) return d[0].msg.replace("Value error, ", "");
  if (e?.code === "ERR_NETWORK") return "Can't reach the server. Check your connection.";
  return "Something went wrong. Please try again.";
}
