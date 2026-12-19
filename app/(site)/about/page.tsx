import Link from "next/link";
import Icon from "@/components/Icon";
import { COMPANY } from "@/lib/company";
import { SERVICES_LIST, TECHNOLOGY } from "@/lib/content";

export const metadata = { title: "About" };

export default function About() {
  return (
    <>
      <section className="section dark">
        <div className="wrap" style={{ maxWidth: 820 }}>
          <h2>About BYD</h2>
          <p style={{ color: "#b5c3cc", marginTop: 12, fontSize: 17 }}>BYD (&quot;Build Your Dreams&quot;) started in 1995 in Shenzhen, China, as a maker of rechargeable batteries. Today it is one of the world&apos;s largest makers of electric and plug-in hybrid cars, and it also builds buses, trucks, rail systems and energy storage.</p>
          <p style={{ color: "#b5c3cc", marginTop: 12 }}>Because BYD makes its own batteries, motors and electronics, its cars bring long range, strong safety and good value. Its Blade Battery uses LFP cells known for safety and long life, and its DM-i and DM-p plug-in hybrids combine electric driving with petrol for long journeys.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid g2" style={{ alignItems: "start" }}>
          <div>
            <h2>About {COMPANY.name}</h2>
            <p className="muted" style={{ marginTop: 10 }}>We bring BYD&apos;s electric and plug-in hybrid cars to Abuja drivers, with a showroom, a service workshop, fast charging and care packages made for Nigerian roads and power.</p>
            <p className="muted" style={{ marginTop: 10 }}>Every owner gets a personal Owner QR: scan it to book service, see your package and follow your car through the workshop. Our team is alerted the moment you book.</p>
            <p className="small muted" style={{ marginTop: 14 }}>{COMPANY.address} · {COMPANY.hours} · {COMPANY.phone}</p>
            <div className="row wrap-row" style={{ marginTop: 16 }}><Link className="btn" href="/showroom">Visit the showroom</Link><Link className="btn ghost" href="/contact">Contact us</Link></div>
          </div>
          <div className="card">
            <b>What we do</b>
            <ul style={{ listStyle: "none", marginTop: 10 }}>
              {SERVICES_LIST.map((s) => <li key={s} className="row" style={{ padding: "6px 0" }}><span style={{ color: "var(--accent)" }}><Icon name="check" size={18} /></span>{s}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="section" style={{ background: "#eaf0f2" }}>
        <div className="wrap">
          <h2>The technology</h2>
          <div className="grid g3" style={{ marginTop: 16 }}>
            {TECHNOLOGY.map(([ic, t, d]) => <div className="card" key={t}><div className="row"><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={18} /></span><b>{t}</b></div><p className="muted small" style={{ marginTop: 8 }}>{d}</p></div>)}
          </div>
        </div>
      </section>
    </>
  );
}
