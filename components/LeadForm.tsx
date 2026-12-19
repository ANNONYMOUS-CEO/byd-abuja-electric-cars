"use client";
import { useState } from "react";
import { api, errMsg } from "@/lib/api";
import TestNotice from "./TestNotice";

export default function LeadForm({ type = "contact", model = "", vehicleId = "", cta = "Send", showDate = false, dark = false }:
  { type?: string; model?: string; vehicleId?: string; cta?: string; showDate?: boolean; dark?: boolean }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", preferredDate: "", message: "" });
  const [state, setState] = useState<{ busy?: boolean; ok?: string; err?: string }>({});
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || f.phone.replace(/\D/g, "").length < 10) return setState({ err: "Please enter your name and a valid phone number." });
    setState({ busy: true });
    try {
      const r = await api.post("/public/leads", { ...f, email: f.email || null, type, model, vehicleId });
      setState({ ok: r.data.message });
      setF({ name: "", phone: "", email: "", preferredDate: "", message: "" });
    } catch (e) {
      setState({ err: errMsg(e) });
    }
  };
  const style = dark ? { color: "#cbd6dd" } : {};
  return (
    <form onSubmit={submit} noValidate>
      <div className="grid g2" style={{ gap: 0, columnGap: 12 }}>
        <label className="f" style={style}>Full name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label className="f" style={style}>Phone (WhatsApp)<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" /></label>
        <label className="f" style={style}>Email (optional)<input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} type="email" autoComplete="email" /></label>
        {showDate && <label className="f" style={style}>Preferred date<input type="date" value={f.preferredDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setF({ ...f, preferredDate: e.target.value })} /></label>}
      </div>
      <label className="f" style={style}>Message (optional)<textarea rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
      <TestNotice />
      <button className="btn" disabled={state.busy}>{state.busy ? "Sending..." : cta}</button>
      {state.ok && <p className="ok">{state.ok}</p>}
      {state.err && <p className="err">{state.err}</p>}
    </form>
  );
}
