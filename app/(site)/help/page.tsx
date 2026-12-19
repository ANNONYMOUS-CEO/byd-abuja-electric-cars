"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import { api, errMsg } from "@/lib/api";
import { COMPANY } from "@/lib/company";

const PROBLEMS = ["Flat tyre", "Won't start", "Battery or charging", "Accident", "Warning light", "Something else"];

// One screen, made for stress: where are you, what happened, your phone.
export default function Help() {
  const [problem, setProblem] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", where: "", model: "" });
  const [state, setState] = useState<{ busy?: boolean; err?: string }>({});
  const [done, setDone] = useState<any>(null);

  const locate = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (p) => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocating(false); },
      () => { setLocating(false); setState({ err: "Couldn't get your location. Type a landmark instead." }); },
      { enableHighAccuracy: true, timeout: 10000 });
  };
  const send = async () => {
    if (!problem) return setState({ err: "Tell us what happened." });
    if (!loc && !f.where.trim()) return setState({ err: "Share your location or type where you are." });
    if (!f.name.trim() || f.phone.replace(/\D/g, "").length < 10) return setState({ err: "Enter your name and phone so we can call you." });
    setState({ busy: true });
    try {
      const r = await api.post("/public/service-requests", {
        service: "roadside", mode: "come_to_me", vehicleModel: f.model, location: loc ? { ...loc, address: f.where } : null,
        notes: `${problem}. ${f.where}`.trim(), name: f.name, phone: f.phone,
      });
      setDone(r.data);
    } catch (e) { setState({ err: errMsg(e) }); }
  };

  if (done) return (
    <div className="flow" style={{ textAlign: "center" }}>
      <div className="done-badge"><Icon name="check" size={34} /></div>
      <h1>Help is on the way</h1>
      <p className="muted">Our team has been alerted (ref <b>{done.ref}</b>). Keep your phone close: we&apos;ll call you in a few minutes.</p>
      <div className="flow-nav" style={{ flexDirection: "column" }}>
        <Link className="btn" href={done.trackUrl}>Follow the response live</Link>
        <a className="btn ghost" href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}><Icon name="phone" size={18} /> Call us now</a>
      </div>
      <p className="small muted" style={{ marginTop: 16 }}>If anyone is hurt, call 112 first.</p>
    </div>
  );

  return (
    <div className="flow">
      <h1>Help on the road</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Tell us three things and we&apos;ll come to you. If anyone is hurt, call 112 first.</p>
      <a className="btn danger block" style={{ padding: 14, marginBottom: 18 }} href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}><Icon name="phone" size={18} /> Or call us now</a>

      <b>1. What happened?</b>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 8, margin: "10px 0 18px" }}>
        {PROBLEMS.map((p) => <button key={p} className={`btn ${problem === p ? "" : "ghost"}`} onClick={() => setProblem(p)}>{p}</button>)}
      </div>

      <b>2. Where are you?</b>
      <button className={`btn block ${loc ? "" : "dark"}`} style={{ margin: "10px 0 8px", padding: 14 }} onClick={locate} disabled={locating}>
        <Icon name="pin" size={18} /> {locating ? "Finding you..." : loc ? "Location shared ✓" : "Share my location"}
      </button>
      <input className="input" placeholder="Landmark (e.g. opposite Jabi Lake Mall)" value={f.where} onChange={(e) => setF({ ...f, where: e.target.value })} />

      <b style={{ display: "block", marginTop: 18 }}>3. How do we reach you?</b>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 6 }}>
        <input className="input" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
        <input className="input" placeholder="Phone" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" />
      </div>
      <input className="input" placeholder="Car model (optional)" value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} />

      {state.err && <p className="err">{state.err}</p>}
      <button className="btn block" style={{ marginTop: 18, padding: 16, fontSize: 16 }} onClick={send} disabled={state.busy}>{state.busy ? "Sending..." : "Send for help"}</button>
    </div>
  );
}
