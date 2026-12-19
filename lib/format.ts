export const naira = (n?: number | null) =>
  n == null ? "Price on request" : "₦" + Math.round(n).toLocaleString("en-NG");

export const short = (n: number) =>
  n >= 1_000_000 ? `₦${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}m` : n >= 1000 ? `₦${Math.round(n / 1000)}k` : `₦${n}`;

export function when(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("en-NG", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function day(iso?: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export function ago(iso?: string | null) {
  if (!iso) return "";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export const STATUS_LABELS: Record<string, string> = {
  booked: "Booked", accepted: "Accepted", checked_in: "Checked in", in_service: "In service",
  ready: "Ready", collected: "Collected", cancelled: "Cancelled",
};
export const STATUS_FLOW = ["booked", "accepted", "checked_in", "in_service", "ready", "collected"];
export const ROLE_LABELS: Record<string, string> = {
  md: "Managing Director", manager: "Branch manager", sales: "Sales", service: "Service advisor",
  technician: "Technician", frontdesk: "Front desk",
};
export const STAGE_LABELS: Record<string, string> = {
  new: "New", contacted: "Contacted", test_drive: "Test drive", negotiation: "Negotiation",
  reserved: "Reserved", sold: "Sold", lost: "Lost",
};

const TITLES = new Set(["DR", "DR.", "MR", "MR.", "MRS", "MRS.", "MS", "MS.", "MISS", "CHIEF", "ALHAJI", "ALHAJA", "HAJIA", "ENGR", "ENGR.", "PROF", "PROF.", "BARR", "BARR.", "HON", "HON.", "SIR", "PASTOR", "REV", "REV."]);
// "Dr. Ada Okeke" -> "Ada" (skips titles so greetings read naturally)
export function firstName(full?: string | null) {
  const parts = (full || "").trim().split(/\s+/);
  const p = parts.find((w) => !TITLES.has(w.toUpperCase()));
  return p || parts[0] || "";
}

export const NEXT_STATUS: Record<string, string> = { booked: "accepted", accepted: "checked_in", checked_in: "in_service", in_service: "ready", ready: "collected" };
export const NEXT_LABEL: Record<string, string> = { booked: "Accept", accepted: "Check in", checked_in: "Start service", in_service: "Mark ready", ready: "Collected" };
export const LEAD_TYPES: Record<string, string> = { test_drive: "Test drive", quote: "Price request", video_walkaround: "Video walkaround",
  package: "Package", trade_in: "Trade-in", service: "Service", contact: "Enquiry" };
