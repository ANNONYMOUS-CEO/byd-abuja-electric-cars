"use client";
import { useMemo, useState } from "react";
import { authed, errMsg } from "@/lib/api";
import { naira } from "@/lib/format";
import Icon from "./Icon";

export type Service = { key: string; label: string; price: number; covered: boolean; left: number; icon: string; desc: string };

function slots() {
  const out: Date[] = [];
  const d = new Date();
  for (let day = 0; out.length < 8 && day < 6; day++) {
    const base = new Date(d.getFullYear(), d.getMonth(), d.getDate() + day);
    if (base.getDay() === 0) continue; // closed on Sunday
    for (const h of [9, 11, 13, 15, 17]) {
      const s = new Date(base); s.setHours(h, 0, 0, 0);
      if (s.getTime() > Date.now() + 45 * 60000) out.push(s);
      if (out.length >= 8) break;
    }
  }
  return out;
}

export default function BookSheet({ token, service, vehicles, onClose, onBooked }:
  { token: string; service: Service; vehicles: any[]; onClose: () => void; onBooked: (b: any) => void }) {
  const roadside = service.key === "roadside";
  const [mode, setMode] = useState(roadside ? "come_to_me" : "branch");
  const [slot, setSlot] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [vehicleId, setVehicleId] = useState(vehicles?.[0]?.id || "");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [state, setState] = useState<{ busy?: boolean; err?: string; locating?: boolean }>({});
  const options = useMemo(slots, []);
  const vat = Math.round(service.price * 0.075);

  const locate = () => {
    if (!navigator.geolocation) return setState({ err: "Location is not available on this phone." });
    setState({ locating: true });
    navigator.geolocation.getCurrentPosition(
      (p) => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setState({}); },
      () => setState({ err: "Couldn't get your location. Add a landmark in the note instead." }),
      { enableHighAccuracy: true, timeout: 10000 });
  };

  const confirm = async () => {
    if (mode === "branch" && !slot) return setState({ err: "Pick a time." });
    setState({ busy: true });
    try {
      const r = await authed(token).post("/owner/bookings", {
        service: service.key, mode, scheduledAt: mode === "branch" ? slot : null, vehicleId, notes,
        location: loc ? { ...loc, address: notes } : null,
      });
      onBooked(r.data);
    } catch (e) { setState({ err: errMsg(e) }); }
  };

  return (
    <div className="sheet" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <h3 style={{ fontSize: 20 }}>{service.label}</h3>
          <button className="btn ghost sm" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button>
        </div>
        <p className="muted small">{service.desc}</p>

        {vehicles?.length > 1 && (
          <label className="f" style={{ marginTop: 12 }}>Which car?
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.model} · {v.plate}</option>)}
            </select>
          </label>
        )}

        {!roadside && (
          <div className="row" style={{ margin: "14px 0 6px", gap: 8 }}>
            {[["branch", "Pick a time"], ["now", "Come now"], ["come_to_me", "Send someone"]].map(([k, l]) => (
              <button key={k} className={`btn sm ${mode === k ? "" : "ghost"}`} onClick={() => setMode(k)}>{l}</button>
            ))}
          </div>
        )}

        {mode === "branch" && (
          <div className="grid" style={{ gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginTop: 8 }}>
            {options.map((s) => {
              const v = s.toISOString();
              return (
                <button key={v} className={`btn sm ${slot === v ? "" : "ghost"}`} onClick={() => setSlot(v)}>
                  {s.toLocaleDateString("en-NG", { weekday: "short", day: "numeric" })} · {s.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}
                </button>
              );
            })}
          </div>
        )}

        {mode === "come_to_me" && (
          <div className="card" style={{ marginTop: 10, padding: 14 }}>
            <div className="row between">
              <span className="small"><Icon name="pin" size={16} className="" /> {loc ? "Location shared" : "Share your location so we can find you"}</span>
              <button className="btn sm" onClick={locate} disabled={state.locating}>{state.locating ? "Locating..." : loc ? "Update" : "Share location"}</button>
            </div>
          </div>
        )}

        <label className="f" style={{ marginTop: 12 }}>{roadside || mode === "come_to_me" ? "Where are you / landmark" : "Anything we should know? (optional)"}
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={roadside ? "e.g. Near Jabi Lake Mall, flat tyre" : "e.g. Noise from front left"} />
        </label>

        <div className="doc" style={{ padding: 14 }}>
          {service.covered ? (
            <div className="row between"><span><b>Covered by your package</b><br /><span className="small muted">You have {service.left} left. This booking uses 1.</span></span><b style={{ color: "var(--accent-ink)" }}>₦0</b></div>
          ) : service.key === "repair" ? (
            <div className="row between"><b>Price after inspection</b><span className="small muted">You approve before work starts</span></div>
          ) : (
            <>
              <div className="row between small"><span>{service.label}</span><span>{naira(service.price)}</span></div>
              <div className="row between small muted"><span>VAT 7.5%</span><span>{naira(vat)}</span></div>
              <div className="row between" style={{ marginTop: 6 }}><b>Total</b><b>{naira(service.price + vat)}</b></div>
            </>
          )}
        </div>
        {state.err && <p className="err">{state.err}</p>}
        <button className="btn block" style={{ marginTop: 14, padding: 14 }} onClick={confirm} disabled={state.busy}>
          {state.busy ? "Booking..." : roadside ? "Send help now" : "Confirm booking"}
        </button>
      </div>
    </div>
  );
}
