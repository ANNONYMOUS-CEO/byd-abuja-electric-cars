"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { errMsg } from "@/lib/api";
import { useOps } from "@/lib/useOps";
import TestNotice from "@/components/TestNotice";

const MODELS = ["BYD Seal", "BYD Sealion 7", "BYD Atto 3", "BYD Dolphin", "BYD Song Plus DM-i", "BYD Leopard 5", "BYD Ti7 DM-p", "BYD Seagull", "BYD Shark 6", "Other"];

export default function NewCustomer() {
  const ops = useOps();
  const router = useRouter();
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "", model: "BYD Seal", plate: "", vin: "", color: "", consent: true });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || f.phone.replace(/\D/g, "").length < 10) return setErr("Enter the customer's name and a valid phone number.");
    setBusy(true); setErr("");
    try {
      const r = await ops.post("/customers", {
        name: f.name, phone: f.phone, email: f.email || null, address: f.address, consentMarketing: f.consent,
        vehicle: { model: f.model, plate: f.plate.toUpperCase(), vin: f.vin, color: f.color },
      });
      router.replace(`/ops/customers/${r.data.id}?new=1`);
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <>
      <div className="ops-top"><h1>Register a customer</h1></div>
      <form className="card" style={{ maxWidth: 640 }} onSubmit={submit} noValidate>
        <TestNotice />
        <p className="muted small" style={{ marginBottom: 14 }}>The customer is added to your list and gets an Owner ID and QR straight away.</p>
        <div className="grid g2" style={{ gap: 0, columnGap: 14 }}>
          <label className="f">Full name<input value={f.name} onChange={up("name")} autoComplete="off" /></label>
          <label className="f">Phone (gets the access code)<input value={f.phone} onChange={up("phone")} inputMode="tel" placeholder="+234 803 000 0000" /></label>
          <label className="f">Email (optional)<input type="email" value={f.email} onChange={up("email")} /></label>
          <label className="f">Address (optional)<input value={f.address} onChange={up("address")} /></label>
          <label className="f">Car model<select value={f.model} onChange={up("model")}>{MODELS.map((m) => <option key={m}>{m}</option>)}</select></label>
          <label className="f">Plate number<input value={f.plate} onChange={up("plate")} style={{ textTransform: "uppercase" }} /></label>
          <label className="f">VIN (optional)<input value={f.vin} onChange={up("vin")} /></label>
          <label className="f">Colour (optional)<input value={f.color} onChange={up("color")} /></label>
        </div>
        <label className="row small" style={{ margin: "6px 0 16px", alignItems: "flex-start" }}>
          <input type="checkbox" checked={f.consent} onChange={up("consent")} style={{ marginTop: 3 }} />
          <span>Customer agrees to receive service reminders and updates by email, SMS and app. (Required by the Nigeria Data Protection Act; they can opt out any time.)</span>
        </label>
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? "Saving..." : "Register and create Owner QR"}</button>
      </form>
    </>
  );
}
