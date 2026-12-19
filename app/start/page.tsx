import Link from "next/link";
import Icon from "@/components/Icon";
import { COMPANY } from "@/lib/company";

export const metadata = { title: "Quick start" };

// The focused "what do you want to do?" screen, opened from "Quick start" on the website.
const TASKS: [string, string, string, string, string?][] = [
  ["/book-service", "wrench", "Book a service", "Maintenance, wash, AC, charging, repair"],
  ["/help", "sos", "Help on the road", "Share your location, we come to you", "sos"],
  ["/showroom", "car", "Find a car", "Browse the virtual showroom"],
  ["/contact?type=test_drive", "calendar", "Book a test drive", "Pick a date"],
  ["/contact?type=quote", "funnel", "Get a price", "For any model"],
  ["/trade-in", "rotate", "Trade in my car", "Get an offer for your petrol car"],
  ["/packages", "gift", "Care packages", "Prepay your service and save"],
  ["/contact", "message", "Ask a question", "We reply quickly"],
];

export default function Start() {
  return (
    <div className="start-shell">
      <div className="wrap" style={{ maxWidth: 760, paddingTop: 22, paddingBottom: 50 }}>
        <div className="row between">
          <Link href="/" className="brand"><span className="brand-mark"><Icon name="bolt" size={17} stroke={2.4} /></span>{COMPANY.name}</Link>
          <Link href="/" className="btn sm" style={{ background: "transparent", borderColor: "#2f3e48" }} aria-label="Back to website"><Icon name="x" size={16} /> Close</Link>
        </div>
        <h1 style={{ fontSize: "clamp(30px, 5vw, 44px)", marginTop: 40 }}>What would you like to do?</h1>
        <p style={{ color: "#a9b8c1", marginTop: 8 }}>Pick one. No account needed.</p>
        <div className="intent-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
          {TASKS.map(([href, ic, t, d, cls]) => (
            <Link key={href} href={href} className={`intent ${cls || ""}`}>
              <span className="ic"><Icon name={ic} /></span>
              <span><b>{t}</b><small>{d}</small></span>
            </Link>
          ))}
        </div>
        <div className="card" style={{ marginTop: 22, background: "rgba(255,255,255,.04)", borderColor: "rgba(255,255,255,.1)", color: "#fff", boxShadow: "none" }}>
          <b>Already an owner?</b>
          <p className="small" style={{ color: "#a9b8c1", margin: "4px 0 10px" }}>Scan the QR on your windscreen or Owner Card, or enter your Owner ID, to book in one tap and see your history.</p>
          <form action="/o" method="get" className="row">
            <input className="input" name="id" placeholder="e.g. AB-7K4Q9" style={{ marginTop: 0, textTransform: "uppercase", fontFamily: "ui-monospace, monospace" }} />
            <button className="btn">Open</button>
          </form>
        </div>
        <p className="small" style={{ color: "#7f919c", marginTop: 20 }}>Prefer to talk? Call {COMPANY.phone} or <a href={`https://wa.me/${COMPANY.whatsapp}`} style={{ color: "#6ff0c6" }}>WhatsApp us</a>.</p>
      </div>
    </div>
  );
}
