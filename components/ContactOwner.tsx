"use client";
import { useState } from "react";
import { api, errMsg } from "@/lib/api";
import Icon from "./Icon";

const REASONS = [
  ["lights_on", "Lights are on"], ["blocking", "Car is blocking me"], ["window_open", "A window is open"],
  ["alarm", "Alarm is going off"], ["other", "Something else"],
] as const;

// Anonymous message to the owner. Neither side sees the other's phone number.
export default function ContactOwner({ ownerId, onClose }: { ownerId: string; onClose: () => void }) {
  const [reason, setReason] = useState<string>("");
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<{ ok?: string; err?: string; busy?: boolean }>({});
  const send = async () => {
    setRes({ busy: true });
    try { const r = await api.post(`/public/o/${ownerId}/contact`, { reason, message: msg }); setRes({ ok: r.data.message }); }
    catch (e) { setRes({ err: errMsg(e) }); }
  };
  return (
    <div className="sheet" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 20 }}>Contact the owner</h3>
        <p className="muted small" style={{ margin: "6px 0 14px" }}>Your message is sent privately. The owner won&apos;t see your number and you won&apos;t see theirs.</p>
        {res.ok ? (
          <div className="card" style={{ textAlign: "center", background: "var(--accent-soft)" }}>
            <Icon name="check" size={28} className="" /><p style={{ marginTop: 8 }}><b>{res.ok}</b></p>
          </div>
        ) : (
          <>
            <div className="grid" style={{ gap: 8 }}>
              {REASONS.map(([k, l]) => (
                <button key={k} className={`btn ${reason === k ? "" : "ghost"}`} onClick={() => setReason(k)}>{l}</button>
              ))}
            </div>
            {reason === "other" && <textarea className="input" rows={2} maxLength={140} placeholder="Short message" value={msg} onChange={(e) => setMsg(e.target.value)} />}
            {res.err && <p className="err">{res.err}</p>}
            <button className="btn block" style={{ marginTop: 14 }} disabled={!reason || res.busy} onClick={send}>Send alert to owner</button>
          </>
        )}
        <button className="btn ghost block sm" style={{ marginTop: 10 }} onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
