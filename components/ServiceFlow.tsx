"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errMsg } from "@/lib/api";
import { naira } from "@/lib/format";
import Icon from "./Icon";
import TestNotice from "./TestNotice";

type Svc = { key: string; label: string; price: number; icon: string; desc: string };

function slots() {
  const out: Date[] = [];
  const d = new Date();
  for (let day = 0; out.length < 8 && day < 6; day++) {
    const base = new Date(d.getFullYear(), d.getMonth(), d.getDate() + day);
    if (base.getDay() === 0) continue;
    for (const h of [9, 11, 13, 15, 17]) {
      const s = new Date(base); s.setHours(h, 0, 0, 0);
      if (s.getTime() > Date.now() + 45 * 60000) out.push(s);
      if (out.length >= 8) break;
    }
  }
  return out;
}

// Book a service as anyone: 4 short steps, no account, no Owner ID needed.
export default function ServiceFlow({ models, ownerFirst }: { models: string[]; ownerFirst: boolean }) {
  const router = useRouter();
  const [services, setServices] = useState<Svc[]>([]);
  const [step, setStep] = useState(0);
  const [svc, setSvc] = useState<Svc | null>(null);
  const [car, setCar] = useState({ model: "", plate: "" });
  const [mode, setMode] = useState("branch");
  const [slot, setSlot] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [me, setMe] = useState({ name: "", phone: "", email: "", notes: "", account: false });
  const [state, setState] = useState<{ busy?: boolean; err?: string }>({});
  const [done, setDone] = useState<any>(null);
  const [ownerOpen, setOwnerOpen] = useState(ownerFirst);
  const [ownerId, setOwnerId] = useState("");
  const options = useMemo(slots, []);

  useEffect(() => { api.get("/public/services").then((r) => setServices(r.data.filter((s: Svc) => s.key !== "roadside"))); }, []);

  const price = svc ? (svc.key === "repair" ? "After inspection" : naira(Math.round(svc.price * 1.075))) : "";
  const next = () => {
    setState({});
    if (step === 0 && !svc) return setState({ err: "Choose a service." });
    if (step === 1 && !car.model) return setState({ err: "Choose your car model (or Other)." });
    if (step === 2 && mode === "branch" && !slot) return setState({ err: "Pick a time." });
    setStep(step + 1);
  };
  const submit = async () => {
    if (!me.name.trim() || me.phone.replace(/\D/g, "").length < 10) return setState({ err: "Enter your name and a valid phone number." });
    setState({ busy: true });
    try {
      const r = await api.post("/public/service-requests", {
        service: svc!.key, vehicleModel: car.model, plate: car.plate, mode, scheduledAt: mode === "branch" ? slot : null,
        location: loc, notes: me.notes, name: me.name, phone: me.phone, email: me.email || null, createAccount: me.account,
      });
      setDone(r.data);
    } catch (e) { setState({ err: errMsg(e) }); }
  };

  if (done) return (
    <div className="flow" style={{ textAlign: "center" }}>
      <div className="done-badge"><Icon name="check" size={34} /></div>
      <h1>You&apos;re booked</h1>
      <p className="muted">Reference <b>{done.ref}</b>. Our service team has been alerted and will confirm shortly by SMS.</p>
      <div className="card" style={{ textAlign: "left", marginTop: 18 }}>
        <div className="row between"><span>{svc?.label}</span><b>{price}</b></div>
        <div className="small muted" style={{ marginTop: 4 }}>{car.model}{car.plate ? ` · ${car.plate.toUpperCase()}` : ""} · {mode === "branch" ? new Date(slot).toLocaleString("en-NG", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : mode === "now" ? "Coming now" : "We come to you"}</div>
      </div>
      {done.ownerId && (
        <div className="card" style={{ textAlign: "left", marginTop: 12, background: "var(--accent-soft)", borderColor: "#bfe9da" }}>
          <b>Your Owner ID: <span style={{ fontFamily: "ui-monospace, monospace" }}>{done.ownerId}</span></b>
          <p className="small muted">Save it. Next time, open it (or scan your QR) to book in one tap and see your history.</p>
        </div>
      )}
      <div className="flow-nav" style={{ flexDirection: "column" }}>
        <Link className="btn" href={done.trackUrl}>Track my booking live</Link>
        <Link className="btn ghost" href="/">Back to home</Link>
      </div>
    </div>
  );

  const titles = ["What do you need?", "Which car?", "When?", "Your details"];
  return (
    <div className="flow">
      <h1>{titles[step]}</h1>
      <div className="steps">{titles.map((_, i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      <div key={step} className="slide-in" onTouchStart={(e) => { (e.currentTarget as any)._x = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - ((e.currentTarget as any)._x ?? 0); if (dx > 80 && step > 0) { setState({}); setStep(step - 1); } }}>

      {step === 0 && (
        <>
          {services.map((s) => (
            <button key={s.key} className={`choice ${svc?.key === s.key ? "sel" : ""}`} onClick={() => { setSvc(s); setStep(1); setState({}); }}>
              <span className="ic"><Icon name={s.icon} /></span>
              <span><b>{s.label}</b><small>{s.desc}</small></span>
              <span className="price">{s.key === "repair" ? "Quote" : naira(s.price)}</span>
            </button>
          ))}
          <Link href="/help" className="choice" style={{ borderColor: "#f3c0c0" }}>
            <span className="ic" style={{ background: "#fde4e4", color: "var(--danger)" }}><Icon name="sos" /></span>
            <span><b>Stuck on the road?</b><small>Get help where you are</small></span>
          </Link>
          <div className="card" style={{ marginTop: 8 }}>
            <button className="row between" style={{ width: "100%", background: "none", border: 0, cursor: "pointer", padding: 0 }} onClick={() => setOwnerOpen(!ownerOpen)}>
              <span className="row"><Icon name="id" /><b>Already an owner? Use your Owner ID</b></span><span className="muted">{ownerOpen ? "−" : "+"}</span>
            </button>
            {ownerOpen && (
              <form className="row" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); if (ownerId) router.push(`/o/${ownerId.trim().toUpperCase()}`); }}>
                <input className="input" style={{ marginTop: 0, textTransform: "uppercase", fontFamily: "ui-monospace, monospace" }} placeholder="e.g. AB-7K4Q9" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} />
                <button className="btn">Open</button>
              </form>
            )}
            {ownerOpen && <p className="small muted" style={{ marginTop: 8 }}>Owners see their package, history and book in one tap. Or just scan the QR on your windscreen.</p>}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          {[...models, "Other"].map((m) => (
            <button key={m} className={`choice ${car.model === m ? "sel" : ""}`} onClick={() => setCar({ ...car, model: m })}>
              <span className="ic"><Icon name="car" /></span><b>{m}</b>
            </button>
          ))}
          <label className="f" style={{ marginTop: 8 }}>Plate number (optional)<input value={car.plate} onChange={(e) => setCar({ ...car, plate: e.target.value })} style={{ textTransform: "uppercase" }} /></label>
        </>
      )}

      {step === 2 && (
        <>
          <div className="tabs">
            {[["branch", "Pick a time"], ["now", "Come now"], ["come_to_me", "Pick up my car"]].map(([k, l]) => (
              <button key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>
            ))}
          </div>
          {mode === "branch" && (
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {options.map((s) => {
                const v = s.toISOString();
                return <button key={v} className={`btn ${slot === v ? "" : "ghost"}`} onClick={() => setSlot(v)}>
                  {s.toLocaleDateString("en-NG", { weekday: "short", day: "numeric" })} · {s.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}
                </button>;
              })}
            </div>
          )}
          {mode === "now" && <div className="card">Come straight to the branch. We&apos;ll be ready for you.</div>}
          {mode === "come_to_me" && (
            <div className="card row between">
              <span className="small">{loc ? "Location shared" : "Share where the car is and we'll pick it up"}</span>
              <button className="btn sm" onClick={() => navigator.geolocation?.getCurrentPosition((p) => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setState({ err: "Couldn't get your location. Add a landmark in the next step." }))}>{loc ? "Update" : "Share location"}</button>
            </div>
          )}
        </>
      )}

      {step === 3 && (
        <>
          <div className="card" style={{ marginBottom: 14, padding: 14 }}>
            <div className="row between"><b>{svc?.label}</b><b>{price}</b></div>
            <div className="small muted">{car.model}{car.plate ? ` · ${car.plate.toUpperCase()}` : ""}{svc?.key !== "repair" ? " · includes VAT" : " · you approve before work starts"}</div>
          </div>
          <label className="f">Full name<input value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} autoComplete="name" /></label>
          <TestNotice />
          <label className="f">Phone (for SMS and WhatsApp updates)<input value={me.phone} onChange={(e) => setMe({ ...me, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" /></label>
          <label className="f">Email (optional)<input value={me.email} onChange={(e) => setMe({ ...me, email: e.target.value })} type="email" autoComplete="email" /></label>
          <label className="f">{mode === "come_to_me" ? "Pick-up address or landmark" : "Anything we should know? (optional)"}<textarea rows={2} value={me.notes} onChange={(e) => setMe({ ...me, notes: e.target.value })} /></label>
          <label className="row small" style={{ alignItems: "flex-start", marginBottom: 6 }}>
            <input type="checkbox" checked={me.account} onChange={(e) => setMe({ ...me, account: e.target.checked })} style={{ marginTop: 3 }} />
            <span><b>Create my owner account</b> so I can track every visit and book in one tap next time. I agree to receive service updates (you can opt out any time).</span>
          </label>
        </>
      )}

      </div>
      {state.err && <p className="err">{state.err}</p>}
      {step > 0 && (
        <div className="flow-nav">
          <button className="btn ghost" onClick={() => { setState({}); setStep(step - 1); }}>Back</button>
          {step < 3 ? <button className="btn" onClick={next}>Continue</button>
            : <button className="btn" onClick={submit} disabled={state.busy}>{state.busy ? "Booking..." : "Confirm booking"}</button>}
        </div>
      )}
    </div>
  );
}
