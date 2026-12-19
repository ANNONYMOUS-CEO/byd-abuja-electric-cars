import Link from "next/link";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import { COMPANY } from "@/lib/company";
import { CHARGING_FAQ } from "@/lib/content";

export const metadata = { title: "Charging" };

export default function Charging() {
  return (
    <section className="section">
      <div className="wrap">
        <h2>Charging in Abuja</h2>
        <p className="lead">Electric driving fits around your day. Here is how charging works, and where to get help.</p>
        <div className="grid g3">
          {[["home", "At home", "Most charging happens overnight where the car is parked. We arrange a wall-box fitted by a qualified electrician and check your wiring first."],
            ["plug", "At our branch", "Fast charging at the branch takes most cars to full in about 40 minutes. Package holders get free sessions; others pay per session."],
            ["sparkle", "Through power cuts", "Charge when supply is on, top up at the branch, or ask about a solar and inverter bundle. Plug-in hybrids can also run on petrol."]].map(([ic, t, d]) => (
            <div className="card" key={t}><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={20} /></span><h3 style={{ margin: "12px 0 6px", fontSize: 18 }}>{t}</h3><p className="muted small">{d}</p></div>
          ))}
        </div>
        <div className="grid g2" style={{ marginTop: 30, alignItems: "start" }}>
          <div className="card">
            <h3 style={{ fontSize: 18 }}>Branch charging point</h3>
            <p className="muted small" style={{ margin: "6px 0 12px" }}>{COMPANY.address}<br />{COMPANY.hours}</p>
            <div className="row wrap-row">
              <Link className="btn" href="/book-service">Book a charging session</Link>
              <a className="btn ghost" href={COMPANY.mapsUrl}><Icon name="pin" size={16} /> Directions</a>
            </div>
            <iframe title="Charging point map" src={`https://www.google.com/maps?q=${encodeURIComponent(COMPANY.address)}&output=embed`} style={{ width: "100%", height: 260, border: 0, borderRadius: 12, marginTop: 14 }} loading="lazy" />
          </div>
          <div><h3 style={{ marginBottom: 12 }}>Questions</h3><Faq items={CHARGING_FAQ} />
            <div className="card" style={{ marginTop: 14 }}><b>Want a home charger?</b><p className="small muted" style={{ margin: "4px 0 10px" }}>Tell us where you live and we&apos;ll arrange a site check.</p><Link href="/contact?type=contact&model=Home%20charger%20installation" className="btn ghost sm">Request installation</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}
