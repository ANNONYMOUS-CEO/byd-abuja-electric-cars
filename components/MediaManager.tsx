"use client";
import { useState } from "react";
import { errMsg } from "@/lib/api";
import { useOps } from "@/lib/useOps";
import Icon from "./Icon";

// Staff add real photos, a 360° photo set, an interior panorama and videos to a showroom car.
export default function MediaManager({ car, onClose, onChange }: { car: any; onClose: () => void; onChange: (v: any) => void }) {
  const ops = useOps();
  const [v, setV] = useState(car);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [link, setLink] = useState("");
  const upload = async (kind: string, files: FileList | null) => {
    if (!files?.length) return;
    setBusy(kind); setErr("");
    const fd = new FormData();
    fd.append("kind", kind);
    Array.from(files).forEach((f) => fd.append("files", f));
    try { const r = await ops.post(`/vehicles/${v.id}/media`, fd); setV(r.data); onChange(r.data); }
    catch (e) { setErr(errMsg(e)); }
    setBusy("");
  };
  const remove = async (field: string, url: string) => { const r = await ops.post(`/vehicles/${v.id}/media/remove`, { field, url }); setV(r.data); onChange(r.data); };
  const addLink = async () => { try { const r = await ops.post(`/vehicles/${v.id}/video-link`, { url: link.trim() }); setV(r.data); onChange(r.data); setLink(""); } catch (e) { setErr(errMsg(e)); } };
  const picker = (kind: string, label: string, accept: string, multiple = true) => (
    <label className="btn sm ghost" style={{ cursor: "pointer" }}>
      <Icon name="plus" size={16} /> {busy === kind ? "Uploading..." : label}
      <input type="file" accept={accept} multiple={multiple} hidden onChange={(e) => upload(kind, e.target.files)} />
    </label>
  );
  return (
    <div className="sheet" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div className="row between"><h3 style={{ fontSize: 20 }}>Photos and videos: {v.model}</h3><button className="btn ghost sm" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button></div>
        <p className="small muted" style={{ margin: "6px 0 14px" }}>Use the branch&apos;s own photos or BYD&apos;s official media. The first photo is the cover in the showroom.</p>

        <b className="small">Photos ({v.images?.length || 0})</b>
        <div className="thumbs" style={{ flexWrap: "wrap", margin: "8px 0" }}>
          {(v.images || []).map((src: string) => (
            <div key={src} style={{ position: "relative" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" style={{ width: 96, height: 64, objectFit: "cover", borderRadius: 8 }} />
              <button onClick={() => remove("images", src)} aria-label="Remove photo" style={{ position: "absolute", top: 2, right: 2, border: 0, borderRadius: 6, background: "rgba(0,0,0,.6)", color: "#fff", cursor: "pointer" }}><Icon name="x" size={14} /></button>
            </div>
          ))}
        </div>
        {picker("image", "Add photos", "image/jpeg,image/png,image/webp")}

        <div style={{ marginTop: 18 }}><b className="small">360° view ({v.spin?.length || 0} frames)</b></div>
        <p className="small muted">24 to 36 photos taken while walking around the car, in order. Uploading replaces the current set.</p>
        {picker("spin", "Upload 360° set", "image/jpeg,image/png,image/webp")}

        <div style={{ marginTop: 18 }}><b className="small">Interior 360° photo</b> {v.panorama && <span className="chip green">Added</span>}</div>
        {picker("panorama", v.panorama ? "Replace interior photo" : "Add interior photo", "image/jpeg,image/png,image/webp", false)}

        <div style={{ marginTop: 18 }}><b className="small">Videos ({v.videos?.length || 0})</b></div>
        {(v.videos || []).map((u: string) => (
          <div key={u} className="row between small" style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 420 }}>{u}</span><button className="btn sm ghost" onClick={() => remove("videos", u)}>Remove</button></div>
        ))}
        <div className="row" style={{ marginTop: 8 }}>
          <input className="input" style={{ marginTop: 0 }} placeholder="Paste a YouTube or Vimeo link" value={link} onChange={(e) => setLink(e.target.value)} />
          <button className="btn" disabled={!link} onClick={addLink}>Add</button>
        </div>
        <div style={{ marginTop: 8 }}>{picker("video", "Upload a video file", "video/mp4,video/webm", false)}</div>
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}
