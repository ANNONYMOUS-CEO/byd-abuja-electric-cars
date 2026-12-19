import Link from "next/link";
import CarArt from "@/components/CarArt";
import Icon from "@/components/Icon";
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
            <h1>Drive electric. <em>We&apos;ll take care</em> of the rest.</h1>
            <p style={{ marginBottom: 0 }}>What would you like to do today? No account needed.</p>
            <div className="intent-grid">
              {[
                ["/showroom", "car", "Find a car", "Browse the showroom"],
                ["/book-service", "wrench", "Book a service", "Maintenance, wash, repair"],
                ["/help", "sos", "Help on the road", "We come to you", "sos"],
                ["/contact?type=test_drive", "calendar", "Test drive", "Pick a date"],
                ["/packages", "gift", "Care packages", "Prepay and save"],
                ["/trade-in", "rotate", "Trade in my car", "Get an offer"],
              ].map(([href, ic, t, d, cls]) => (
                <Link key={href} href={href} className={`intent ${cls || ""}`}>
                  <span className="ic"><Icon name={ic} /></span>
                  <span><b>{t}</b><small>{d}</small></span>
                </Link>
              ))}
            </div>
            <p className="small" style={{ marginTop: 16, color: "#93a4af" }}>
              Already an owner? <Link href="/book-service?owner=1" style={{ color: "#6ff0c6" }}>Scan or enter your Owner ID</Link> for one-tap booking.
            </p>
          </div>
          <div>{hero && <CarArt body={hero.bodyType} color={hero.colorHex} label={hero.model} />}</div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="row between wrap-row">
            <div><h2>Featured in the showroom</h2><p className="lead">Turn each car around, look inside, and request a price or live video walkaround.</p></div>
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
              ["scan", "Scan your Owner QR", "Every owner gets a personal QR on the windscreen, an Owner Card and their phone wallet."],
              ["phone", "Our phone rings", "Tap a service and your advisor is alerted instantly. No calls, no waiting on hold."],
              ["gift", "Packages that work", "See exactly how many services, washes and charging sessions you have left."],
              ["shield", "Private by design", "Strangers who scan your sticker see nothing personal, and can only alert you anonymously."],
            ].map(([ic, t, d]) => (
              <div className="feature" key={t}>
                <div className="ic"><Icon name={ic} /></div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid g2" style={{ alignItems: "center" }}>
          <div>
            <h2>Not sure yet? See it live.</h2>
            <p className="lead">Book a live video walkaround. One of our advisors will show you the car over WhatsApp video, inside and out, from wherever you are.</p>
            <Link className="btn" href="/contact?type=video_walkaround">Book a video walkaround</Link>
          </div>
          <div className="card">
            <b>Thinking of switching from petrol?</b>
            <p className="muted small" style={{ margin: "6px 0 12px" }}>Ask about trade-in: tell us your current car and we&apos;ll call you with an offer.</p>
            <Link className="btn ghost" href="/contact?type=trade_in">Get a trade-in offer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
