import LeadForm from "@/components/LeadForm";
import { COMPANY } from "@/lib/company";

const TITLES: Record<string, string> = {
  test_drive: "Book a test drive", video_walkaround: "Book a live video walkaround", trade_in: "Get a trade-in offer",
  package: "Get an after-sales package", quote: "Get a price", contact: "Talk to us",
  partnership: "Partnership enquiry", fleet: "Fleet and corporate sales",
};

export const metadata = { title: "Contact" };

export default function Contact({ searchParams }: { searchParams: { type?: string; model?: string } }) {
  const type = searchParams.type && TITLES[searchParams.type] ? searchParams.type : "contact";
  return (
    <section className="section">
      <div className="wrap grid g2" style={{ alignItems: "start" }}>
        <div className="card">
          <h2 style={{ fontSize: 28 }}>{TITLES[type]}</h2>
          {searchParams.model && <p className="muted" style={{ marginBottom: 10 }}>About: {searchParams.model}</p>}
          <div style={{ marginTop: 14 }}>
            <LeadForm type={type} model={searchParams.model || ""} cta="Send request" showDate={type === "test_drive" || type === "video_walkaround"} />
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>We use your details only to respond and, if you agree, to send service updates. You can ask us to update or delete your data at any time.</p>
        </div>
        <div>
          <h3>Visit the branch</h3>
          <p className="muted" style={{ margin: "6px 0 16px" }}>{COMPANY.address}<br />{COMPANY.hours}<br />{COMPANY.phone}</p>
          <iframe title="Branch location map" src={`https://www.google.com/maps?q=${encodeURIComponent(COMPANY.address)}&output=embed`}
            style={{ width: "100%", height: 320, border: 0, borderRadius: 16 }} loading="lazy" />
        </div>
      </div>
    </section>
  );
}
