"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { api, errMsg } from "@/lib/api";

// Trade-in: tell us your current car, we call with an offer.
export default function TradeIn() {
  const [f, setF] = useState({ make: "", model: "", year: "", mileage: "", want: "", name: "", phone: "", email: "" });
  const [state, setState] = useState<{ busy?: boolean; err?: string; ok?: boolean }>({});
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const send = async () => {
    if (!f.make || !f.model) return setState({ err: "Tell us your current car." });
    if (!f.name.trim() || f.phone.replace(/\D/g, "").length < 10) return setState({ err: "Enter your name and a valid phone number." });
    setState({ busy: true });
    try {
      await api.post("/public/leads", { type: "trade_in", name: f.name, phone: f.phone, email: f.email || null, model: f.want,
        message: `Current car: ${f.year} ${f.make} ${f.model}, ${f.mileage || "?"} km. Interested in: ${f.want || "not sure yet"}.` });
      setState({ ok: true });
    } catch (e) { setState({ err: errMsg(e) }); }
  };
  if (state.ok) return (
    <div className="flow" style={{ textAlign: "center" }}>
      <div className="done-badge"><Icon name="check" size={34} /></div>
      <h1>Thanks, {f.name.split(" ")[0]}</h1>
      <p className="muted">A sales advisor will call you with an offer for your {f.make} {f.model}.</p>
      <div className="flow-nav" style={{ flexDirection: "column" }}><Link className="btn" href="/showroom">Browse the showroom meanwhile</Link></div>
    </div>
  );
  return (
    <div className="flow">
      <h1>Trade in your car</h1>
      <p className="muted" style={{ marginBottom: 18 }}>Swap your petrol car for electric. Tell us about it and we&apos;ll call you with an offer.</p>
      <b>Your current car</b>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 8, margin: "8px 0 16px" }}>
        <input className="input" placeholder="Make (e.g. Toyota)" value={f.make} onChange={up("make")} />
        <input className="input" placeholder="Model (e.g. Camry)" value={f.model} onChange={up("model")} />
        <input className="input" placeholder="Year" inputMode="numeric" value={f.year} onChange={up("year")} />
        <input className="input" placeholder="Mileage (km)" inputMode="numeric" value={f.mileage} onChange={up("mileage")} />
      </div>
      <label className="f">Which car would you like? (optional)<input value={f.want} onChange={up("want")} placeholder="e.g. BYD Atto 3" /></label>
      <b>Your details</b>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
        <input className="input" placeholder="Full name" value={f.name} onChange={up("name")} autoComplete="name" />
        <input className="input" placeholder="Phone" inputMode="tel" value={f.phone} onChange={up("phone")} autoComplete="tel" />
      </div>
      <input className="input" placeholder="Email (optional)" type="email" value={f.email} onChange={up("email")} />
      {state.err && <p className="err">{state.err}</p>}
      <button className="btn block" style={{ marginTop: 18, padding: 14 }} onClick={send} disabled={state.busy}>{state.busy ? "Sending..." : "Get my offer"}</button>
    </div>
  );
}
