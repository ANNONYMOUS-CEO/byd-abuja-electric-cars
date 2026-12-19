import Link from "next/link";
import CarCard from "@/components/CarCard";
import Faq from "@/components/Faq";
import HeroTrack from "@/components/HeroTrack";
import Icon from "@/components/Icon";
import PaymentEstimator from "@/components/PaymentEstimator";
import SavingsCalculator from "@/components/SavingsCalculator";
import Slider from "@/components/Slider";
import SwitchQuiz from "@/components/SwitchQuiz";
import { CHARGING_FAQ, MYTHS, TECHNOLOGY, WHY_ELECTRIC } from "@/lib/content";
import { getJSON } from "@/lib/server";

export default async function Home() {
  const cars = await getJSON<any[]>("/public/vehicles", []);
  const hero = cars.find((c) => c.featured) || cars[0];
  return (
    <>
      {/* 1. The promise */}
      <section className="hero">
        <div className="wrap inner">
          <div>
            <span className="chip" style={{ background: "#13332b", color: "#6ff0c6" }}><Icon name="sparkle" size={14} /> BYD electric and plug-in hybrid cars in Abuja</span>
            <h1 style={{ marginTop: 16 }}>Stop buying fuel. <em>Start enjoying</em> the drive.</h1>
            <p>Electric cars are quieter, smoother and far cheaper to run. See the cars, see your saving in Naira, and let us take care of charging and service.</p>
            <div className="row wrap-row">
              <Link className="btn" href="/showroom">Enter the virtual showroom</Link>
              <Link className="btn light" href="#should-i-switch">Should I switch?</Link>
            </div>
            <Link href="/start" className="quick-start qs-glow">
              <span className="ic"><Icon name="sparkle" size={18} /></span>
              <span><b>Quick start</b><small>Tell us what you need: book a service, get help, trade in, and more</small></span>
              <Icon name="arrow" size={18} />
            </Link>
          </div>
          <div><HeroTrack color={hero?.colorHex || "#1f4f94"} model={hero?.model} /></div>
        </div>
        <svg className="skyline" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62l60-8 50 12 70-22 60 18 80-4V30h12v30h50V40h20v22l60-16 70 12 60-28 80 30 50-8 70 14 80-18 50 10v42Z" /></svg>
        <div className="flag-strip" />
      </section>

      {/* 2. The numbers that make people switch */}
      <section style={{ background: "#fff", borderBottom: "1px solid var(--line)" }}>
        <div className="wrap grid g4" style={{ padding: "34px 20px" }}>
          {[["₦1.5m+", "saved on fuel and servicing a year*"], ["About 70%", "cheaper per kilometre than petrol*"], ["40 min", "fast charge at our branch"], ["0", "fuel queues, oil changes or exhaust fumes"]].map(([n, d]) => (
            <div key={d}><div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-.03em", color: "var(--accent-ink)" }}>{n}</div><div className="muted small">{d}</div></div>
          ))}
        </div>
        <p className="wrap small muted" style={{ paddingBottom: 14, marginTop: -18 }}>*Typical Abuja driver: 1,200 km a month, petrol at ₦1,200/L vs electricity at ₦209.50/kWh. Try your own figures below.</p>
      </section>

      {/* 3. Is it right for me? */}
      <section className="section" id="should-i-switch">
        <div className="wrap grid g2" style={{ alignItems: "center", gap: 34 }}>
          <div>
            <h2>Should I switch? Find out in 4 taps.</h2>
            <p className="lead">Answer four quick questions about how you drive and we&apos;ll tell you whether a fully electric car or a plug-in hybrid suits you, which model to try, and roughly what you&apos;d save.</p>
            <div className="grid" style={{ gap: 10 }}>
              {WHY_ELECTRIC.map(([ic, t, d]) => <div key={t} className="row" style={{ alignItems: "flex-start" }}><span className="chip green" style={{ padding: 7 }}><Icon name={ic} size={16} /></span><span><b>{t}.</b> <span className="muted small">{d}</span></span></div>)}
            </div>
          </div>
          <SwitchQuiz />
        </div>
      </section>

      {/* 4. The cars */}
      <section className="section" style={{ background: "#eaf0f2" }}>
        <div className="wrap">
          <Slider title={<><h2>Find your car</h2><p className="lead" style={{ marginBottom: 8 }}>Swipe through the showroom. Every car has photos, videos and a live video walkaround on request.</p></>}
            action={<Link href="/showroom" className="btn ghost sm" style={{ marginRight: 8 }}>All models</Link>}>
            {cars.map((c) => <CarCard key={c.id} c={c} />)}
          </Slider>
        </div>
      </section>

      {/* 5. Doubts answered */}
      <section className="section">
        <div className="wrap">
          <h2>&quot;But what about...?&quot;</h2>
          <p className="lead">The worries we hear most, and the honest answers.</p>
          <div className="grid g2">
            {MYTHS.map(([m, f]) => (
              <div className="myth" key={m}>
                <div><small style={{ color: "var(--danger)" }}>You might think</small><b>{m}</b></div>
                <div><small style={{ color: "var(--accent-ink)" }}>The reality</small><span className="small">{f}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. The saving, in their own numbers */}
      <section className="section" style={{ background: "#eaf0f2" }} id="savings">
        <div className="wrap">
          <h2>See your saving in Naira</h2>
          <p className="lead">Put in your own figures. Most drivers are surprised.</p>
          <SavingsCalculator />
        </div>
      </section>

      {/* 7. Life after purchase */}
      <section className="section dark">
        <div className="wrap">
          <h2>Ownership, made effortless</h2>
          <p className="lead">The part most dealers forget is the part we built around: life after you drive away.</p>
          <div className="grid g4">
            {[
              ["scan", "Scan your Owner QR", "Every owner gets a personal QR on the windscreen, an Owner Card and their phone."],
              ["phone", "Our phone rings", "Tap a service and your advisor is alerted instantly. No waiting on hold."],
              ["gift", "Packages that work", "See exactly how many services, washes and charging sessions you have left."],
              ["sos", "Help on the road", "Share your location and we come to you."],
            ].map(([ic, t, d]) => <div className="feature" key={t}><div className="ic"><Icon name={ic} /></div><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      {/* 8. How easy switching is */}
      <section className="section">
        <div className="wrap">
          <h2>Switching takes four steps</h2>
          <div className="grid g4" style={{ marginTop: 18 }}>
            {[["Explore", "Browse the showroom or book a live video walkaround.", "/showroom"], ["Test drive", "Feel the instant, silent pick-up for yourself.", "/contact?type=test_drive"],
              ["Plan", "Choose cash or a payment plan, and trade in your petrol car.", "#pay"], ["Drive away", "With your Owner QR, care package and home charger sorted.", "/packages"]].map(([t, d, h], i) => (
              <Link key={t} href={h} className="card" style={{ display: "block" }}><div className="step-num">{i + 1}</div><h3 style={{ margin: "12px 0 4px", fontSize: 18 }}>{t}</h3><p className="muted small">{d}</p></Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Within reach */}
      <section className="section" style={{ background: "#eaf0f2" }} id="pay">
        <div className="wrap grid g2" style={{ alignItems: "start", gap: 30 }}>
          <div>
            <h2>Within reach</h2>
            <p className="lead">Spread the cost with a payment plan through our partner banks, and use your current car as part of the deposit.</p>
            <div className="card row between" style={{ marginBottom: 12 }}><span><b>Trade in your petrol car</b><br /><span className="small muted">Tell us about it and get an offer.</span></span><Link href="/trade-in" className="btn sm">Get an offer</Link></div>
            <div className="card row between"><span><b>Fleet, government and corporate</b><br /><span className="small muted">Bulk pricing, fleet care packages and charging for your premises.</span></span><Link href="/contact?type=fleet" className="btn sm ghost">Talk to us</Link></div>
          </div>
          <PaymentEstimator />
        </div>
      </section>

      {/* 10. Technology and charging */}
      <section className="section" id="technology">
        <div className="wrap">
          <h2>BYD technology</h2>
          <p className="lead">Features vary by model and trim. Ask us what&apos;s included on the car you like.</p>
          <div className="grid g3">
            {TECHNOLOGY.map(([ic, t, d]) => <div className="card" key={t}><div className="row"><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={18} /></span><b>{t}</b></div><p className="muted small" style={{ marginTop: 8 }}>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} id="charging">
        <div className="wrap grid g2" style={{ alignItems: "start" }}>
          <div>
            <h2>Charging, sorted</h2>
            <p className="lead">Charge at home overnight, at work, or at our branch fast charger. Plug-in hybrids give you petrol as a back-up.</p>
            <div className="grid" style={{ gap: 10 }}>
              {[["home", "Home charging", "We arrange a wall-box installed by a qualified electrician."], ["plug", "Branch fast charging", "About 40 minutes to full on most models. Free sessions with packages."], ["sparkle", "Solar and inverter bundles", "Keep charging through power cuts."]].map(([ic, t, d]) => (
                <div className="card row" key={t} style={{ alignItems: "flex-start" }}><span className="chip green" style={{ padding: 8 }}><Icon name={ic} size={18} /></span><span><b>{t}</b><br /><span className="small muted">{d}</span></span></div>
              ))}
            </div>
            <Link href="/charging" className="btn ghost" style={{ marginTop: 14 }}>Charging guide <Icon name="arrow" size={16} /></Link>
          </div>
          <div><h3 style={{ marginBottom: 12 }}>Charging questions</h3><Faq items={CHARGING_FAQ} /></div>
        </div>
      </section>

      {/* 11. Trust */}
      <section className="section dark">
        <div className="wrap grid g2" style={{ alignItems: "center" }}>
          <div>
            <h2>About BYD</h2>
            <p style={{ color: "#b5c3cc", marginTop: 10 }}>BYD (&quot;Build Your Dreams&quot;) began in 1995 as a battery maker in Shenzhen, China, and is now one of the world&apos;s largest makers of electric and plug-in hybrid cars. It makes its own batteries, motors and chips, which is why its cars combine long range, safety and value.</p>
            <p style={{ color: "#b5c3cc", marginTop: 10 }}>Our Abuja branch brings these cars to Nigerian drivers with a showroom, a service workshop, fast charging, EV technician training and care packages built for local conditions.</p>
            <Link href="/about" className="btn light" style={{ marginTop: 18 }}>More about us</Link>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {[["wrench", "Trained EV technicians", "Our workshop and training programme are built for electric and hybrid cars."], ["shield", "Genuine parts and warranty support", "Ask about the warranty on your model."], ["gift", "Care packages", "Prepaid service, washes, roadside help and charging."]].map(([ic, t, d]) => (
              <div key={t} className="feature row" style={{ alignItems: "flex-start", padding: 16 }}><div className="ic"><Icon name={ic} /></div><span><b>{t}</b><br /><span style={{ color: "#9fb0bb" }} className="small">{d}</span></span></div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. The push */}
      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <h2 style={{ color: "#fff" }}>Ready to make the switch?</h2>
            <p style={{ opacity: .9, margin: "8px 0 20px", maxWidth: 560 }}>Book a test drive today. Feel the instant, silent power for yourself, and leave with your saving in writing.</p>
            <div className="row wrap-row">
              <Link className="btn light" href="/contact?type=test_drive">Book a test drive</Link>
              <Link className="btn dark" href="/contact?type=video_walkaround">Live video walkaround</Link>
              <Link className="btn dark" href="/start">Quick start</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
