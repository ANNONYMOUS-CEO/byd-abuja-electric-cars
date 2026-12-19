import Link from "next/link";
import CarArt from "@/components/CarArt";
import Faq from "@/components/Faq";
import Icon from "@/components/Icon";
import SavingsCalculator from "@/components/SavingsCalculator";
import { CHARGING_FAQ, TECHNOLOGY, WHY_ELECTRIC } from "@/lib/content";
import { getJSON } from "@/lib/server";
import { naira } from "@/lib/format";

type V = { id: string; model: string; trim: string; powertrain: string; bodyType: string; price: number | null; colorHex: string; rangeKm: number; seats: number; featured: boolean };

export default async function Home() {
  const cars = await getJSON<V[]>("/public/vehicles", []);
  const hero = cars.find((c) => c.featured) || cars[0];
  return (
    <>
      <section className="hero">
        <div className="wrap inner">
          <div>
            <span className="chip" style={{ background: "#13332b", color: "#6ff0c6" }}><Icon name="sparkle" size={14} /> BYD electric and plug-in hybrid cars in Abuja</span>
            <h1 style={{ marginTop: 16 }}>Drive electric. <em>We&apos;ll take care</em> of the rest.</h1>
            <p>Explore every car in our virtual showroom, see how much you&apos;d save in Naira, and book service in a few taps. Owners scan their QR and our team is on it.</p>
            <div className="row wrap-row">
              <Link className="btn" href="/showroom">Enter the virtual showroom</Link>
              <Link className="btn light" href="/contact?type=test_drive">Book a test drive</Link>
            </div>
            <Link href="/start" className="quick-start">
              <span className="ic"><Icon name="sparkle" size={18} /></span>
              <span><b>Quick start</b><small>Tell us what you need: book a service, get help, trade in, and more</small></span>
              <Icon name="arrow" size={18} />
            </Link>
            <div className="hero-stats">
              <div><b>{cars.length || 8} models</b><span>EV and plug-in hybrid</span></div>
              <div><b>Scan to book</b><span>Owner QR on every car</span></div>
              <div><b>40 min</b><span>Fast charging at the branch</span></div>
            </div>
          </div>
          <div>{hero && <CarArt body={hero.bodyType} color={hero.colorHex} label={hero.model} />}</div>
        </div>
        <svg className="skyline" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62l60-8 50 12 70-22 60 18 80-4V30h12v30h50V40h20v22l60-16 70 12 60-28 80 30 50-8 70 14 80-18 50 10v42Z" /></svg>
        <div className="flag-strip" />
      </section>

      <section className="section">
        <div className="wrap">
          <div className="row between wrap-row">
            <div><h2>Featured in the showroom</h2><p className="lead">Turn each car around, look inside, and request a price or a live video walkaround.</p></div>
            <Link href="/showroom" className="btn ghost">See all models <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="grid g3">
            {cars.slice(0, 3).map((c) => (
              <Link key={c.id} href={`/showroom/${c.id}`} className="car-card">
                <div className="art"><CarArt body={c.bodyType} color={c.colorHex} label={c.model} /></div>
                <div className="body">
                  <div className="row between"><h3>{c.model}</h3><span className={`chip ${c.powertrain === "EV" ? "green" : "blue"}`}>{c.powertrain}</span></div>
                  <div className="specs"><span>{c.trim}</span><span>{c.rangeKm} km range</span><span>{c.seats} seats</span></div>
                  <p style={{ marginTop: 10, fontWeight: 700 }}>{naira(c.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap">
          <h2>Ownership, made effortless</h2>
          <p className="lead">The part most dealers forget is the part we built around: life after you drive away.</p>
          <div className="grid g4">
            {[
              ["scan", "Scan your Owner QR", "Every owner gets a personal QR on the windscreen, an Owner Card and their phone."],
              ["phone", "Our phone rings", "Tap a service and your advisor is alerted instantly. No waiting on hold."],
              ["gift", "Packages that work", "See exactly how many services, washes and charging sessions you have left."],
              ["shield", "Private by design", "Strangers who scan your sticker see nothing personal, and can only alert you anonymously."],
            ].map(([ic, t, d]) => (
              <div className="feature" key={t}><div className="ic"><Icon name={ic} /></div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="technology">
        <div className="wrap">
          <h2>BYD technology</h2>
          <p className="lead">Features vary by model and trim. Ask us what&apos;s included on the car you like.</p>
          <div className="grid g3">
            {TECHNOLOGY.map(([ic, t, d]) => (
              <div className="card" key={t}><div className="row"><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={18} /></span><b>{t}</b></div><p className="muted small" style={{ marginTop: 8 }}>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#eaf0f2" }} id="savings">
        <div className="wrap">
          <h2>Electric makes sense in Nigeria</h2>
          <p className="lead">From Abuja commutes to Lagos traffic, electric driving changes what a car costs to run.</p>
          <div className="grid g4" style={{ marginBottom: 26 }}>
            {WHY_ELECTRIC.map(([ic, t, d]) => (
              <div key={t}><div className="row"><Icon name={ic} /><b>{t}</b></div><p className="muted small" style={{ marginTop: 6 }}>{d}</p></div>
            ))}
          </div>
          <h3 style={{ marginBottom: 12 }}>How much would you save?</h3>
          <SavingsCalculator />
        </div>
      </section>

      <section className="section" id="charging">
        <div className="wrap grid g2" style={{ alignItems: "start" }}>
          <div>
            <h2>Charging, sorted</h2>
            <p className="lead">Charge at home overnight, at work, or at our branch fast charger. Plug-in hybrids give you petrol as a back-up.</p>
            <div className="grid" style={{ gap: 10 }}>
              {[["home", "Home charging", "We arrange a wall-box installed by a qualified electrician."], ["plug", "Branch fast charging", "About 40 minutes to full on most models. Free sessions with packages."], ["sparkle", "Solar and inverter options", "Keep charging through power cuts. Ask us for a bundle."]].map(([ic, t, d]) => (
                <div className="card row" key={t} style={{ alignItems: "flex-start" }}><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={18} /></span><span><b>{t}</b><br /><span className="small muted">{d}</span></span></div>
              ))}
            </div>
            <Link href="/charging" className="btn ghost" style={{ marginTop: 14 }}>Charging guide <Icon name="arrow" size={16} /></Link>
          </div>
          <div><h3 style={{ marginBottom: 12 }}>Charging questions</h3><Faq items={CHARGING_FAQ} /></div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap grid g2" style={{ alignItems: "center" }}>
          <div>
            <h2>About BYD</h2>
            <p style={{ color: "#b5c3cc", marginTop: 10 }}>BYD (&quot;Build Your Dreams&quot;) began in 1995 as a battery maker in Shenzhen, China, and is now one of the world&apos;s largest makers of electric and plug-in hybrid cars. It makes its own batteries, motors and chips, which is why its cars combine long range, safety and value.</p>
            <p style={{ color: "#b5c3cc", marginTop: 10 }}>Our Abuja branch brings these cars to Nigerian drivers with a showroom, a service workshop, fast charging and care packages built for local conditions.</p>
            <Link href="/about" className="btn light" style={{ marginTop: 18 }}>More about us</Link>
          </div>
          <div className="card" style={{ background: "var(--ink-2)", borderColor: "#1f2c37", color: "#fff" }}>
            <b>Not sure yet? See it live.</b>
            <p style={{ color: "#9fb0bb", margin: "6px 0 14px" }} className="small">An advisor shows you any car over WhatsApp video, inside and out, from wherever you are. Thinking of switching from petrol? Get a trade-in offer.</p>
            <div className="row wrap-row">
              <Link className="btn" href="/contact?type=video_walkaround">Book a video walkaround</Link>
              <Link className="btn light" href="/trade-in">Trade in my car</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
