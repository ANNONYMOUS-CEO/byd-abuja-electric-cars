"use client";
import { useEffect, useState } from "react";
import CarArt from "@/components/CarArt";
import Icon from "@/components/Icon";
import MediaManager from "@/components/MediaManager";
import { errMsg } from "@/lib/api";
import { naira } from "@/lib/format";
import { useOps } from "@/lib/useOps";

const EMPTY = { model: "", trim: "", powertrain: "EV", bodyType: "SUV", year: 2026, color: "", colorHex: "#1f4f94", price: "", rangeKm: "", seats: "5", powerHp: "", description: "" };

export default function Inventory() {
  const ops = useOps();
  const [list, setList] = useState<any[] | null>(null);
  const [f, setF] = useState<any>(null);
  const [err, setErr] = useState("");
  const [media, setMedia] = useState<any>(null);
  const load = () => ops.get("/vehicles").then((r) => setList(r.data));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const save = async () => {
    setErr("");
    try {
      await ops.post("/vehicles", { ...f, price: f.price ? Number(f.price) : null, rangeKm: Number(f.rangeKm) || null, seats: Number(f.seats) || null, powerHp: Number(f.powerHp) || null, year: Number(f.year) });
      setF(null); load();
    } catch (e) { setErr(errMsg(e)); }
  };
  const patch = async (id: string, body: any) => { await ops.patch(`/vehicles/${id}`, body); load(); };
  return (
    <>
      <div className="ops-top"><div><h1>Showroom stock</h1><p className="muted small">What you publish here appears in the virtual showroom on the website.</p></div>
        <button className="btn" onClick={() => setF({ ...EMPTY })}><Icon name="plus" size={18} /> Add car</button></div>
      {!list ? <div className="spinner" /> : (
        <div className="grid g3">
          {list.map((v) => (
            <div key={v.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {v.images?.[0] ? <img src={v.images[0]} alt={v.model} className="car-photo" /> : <div style={{ background: "linear-gradient(180deg,#f2f5f6,#e2e8eb)", padding: "12px 6px 4px" }}><CarArt body={v.bodyType} color={v.colorHex} label={v.model} /></div>}
              <div style={{ padding: 14 }}>
                <div className="row between"><b>{v.model}</b><span className={`chip ${v.status === "available" ? "green" : v.status === "reserved" ? "amber" : ""}`}>{v.status}</span></div>
                <div className="small muted">{v.trim} · {v.powertrain} · {naira(v.price)}</div>
                <div className="small muted">{v.images?.length || 0} photos · {v.videos?.length || 0} videos · {v.spin?.length ? `360° (${v.spin.length})` : "no 360°"}{v.panorama ? " · interior tour" : ""}</div>
                <div className="row wrap-row" style={{ marginTop: 10, gap: 6 }}>
                  <select className="input" style={{ marginTop: 0, padding: "6px 8px", width: "auto" }} value={v.status} onChange={(e) => patch(v.id, { status: e.target.value })}>
                    <option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option>
                  </select>
                  <button className="btn sm" onClick={() => setMedia(v)}><Icon name="plus" size={14} /> Photos and videos</button>
                  <button className="btn sm ghost" onClick={() => patch(v.id, { published: !v.published })}>{v.published ? "Hide from website" : "Publish"}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {media && <MediaManager car={media} onClose={() => setMedia(null)} onChange={() => load()} />}
      {f && (
        <div className="sheet" onClick={() => setF(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>Add a car to the showroom</h3>
            <div className="grid g2" style={{ gap: 0, columnGap: 12 }}>
              {[["model", "Model"], ["trim", "Trim"], ["color", "Colour name"], ["price", "Price (₦, blank = on request)"], ["rangeKm", "Range (km)"], ["powerHp", "Power (hp)"], ["seats", "Seats"], ["year", "Year"]].map(([k, l]) => (
                <label key={k} className="f">{l}<input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} inputMode={["price", "rangeKm", "powerHp", "seats", "year"].includes(k) ? "numeric" : undefined} /></label>
              ))}
              <label className="f">Powertrain<select value={f.powertrain} onChange={(e) => setF({ ...f, powertrain: e.target.value })}><option>EV</option><option>PHEV</option><option>Hybrid</option></select></label>
              <label className="f">Body<select value={f.bodyType} onChange={(e) => setF({ ...f, bodyType: e.target.value })}><option>SUV</option><option>Sedan</option><option>Hatchback</option></select></label>
              <label className="f">Colour<input type="color" value={f.colorHex} onChange={(e) => setF({ ...f, colorHex: e.target.value })} style={{ height: 44 }} /></label>
            </div>
            <label className="f">Description<textarea rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
            <p className="small muted">After adding the car, use &quot;Photos and videos&quot; to upload real photos, a 360° set, an interior photo and videos.</p>
            {err && <p className="err">{err}</p>}
            <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={save} disabled={!f.model}>Add car</button><button className="btn ghost" onClick={() => setF(null)}>Cancel</button></div>
          </div>
        </div>
      )}
    </>
  );
}
