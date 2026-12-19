"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { errMsg } from "@/lib/api";
import { when } from "@/lib/format";
import { useOps } from "@/lib/useOps";

const TEMPLATES = [
  ["Service week", "Free health check this week, {{name}}", "Hello {{name}},\nBring your car in this week for a free battery and tyre check. Scan your Owner QR to book a time.\nSee you soon!"],
  ["Package expiring", "Your package ends soon, {{name}}", "Hello {{name}},\nYour after-sales package ends this month. Renew now and keep your free services, washes and charging sessions."],
  ["New arrival", "Just arrived in our showroom", "Hello {{name}},\nA new model has just arrived. Book a test drive or a live video walkaround from our website."],
];

export default function Broadcast() {
  const ops = useOps();
  const [segs, setSegs] = useState<any>(null);
  const [hist, setHist] = useState<any[]>([]);
  const [f, setF] = useState({ segment: "mine", model: "", subject: "", body: "", email: true, push: true, text: false });
  const [res, setRes] = useState<{ ok?: string; err?: string; busy?: boolean }>({});
  const load = () => { ops.get("/broadcasts/segments").then((r) => setSegs(r.data)); ops.get("/broadcasts").then((r) => setHist(r.data)); };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async () => {
    if (!f.subject.trim() || !f.body.trim()) return setRes({ err: "Add a subject and a message." });
    setRes({ busy: true });
    try {
      const channels = ["inapp", ...(f.email ? ["email"] : []), ...(f.push ? ["push"] : []), ...(f.text ? ["text"] : [])];
      const r = await ops.post("/broadcasts", { segment: f.segment, model: f.model, subject: f.subject, body: f.body, channels });
      setRes({ ok: `Sent to ${r.data.recipients} customers (${r.data.emailsQueued ?? 0} emails${f.text ? `, ${r.data.textsSent ?? 0} texts by SMS/WhatsApp` : ""}, in-app to all).` });
      setF({ ...f, subject: "", body: "" }); load();
    } catch (e) { setRes({ err: errMsg(e) }); }
  };
  const count = segs?.segments.find((s: any) => s.key === f.segment)?.count ?? 0;
  return (
    <>
      <div className="ops-top"><div><h1>Broadcast</h1><p className="muted small">Email, SMS, WhatsApp, app notification and push to your customers. Unsubscribes are handled automatically.</p></div></div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card">
          <label className="f">Send to
            <select value={f.segment} onChange={(e) => setF({ ...f, segment: e.target.value })}>
              {segs?.segments.map((s: any) => <option key={s.key} value={s.key}>{s.label} ({s.count})</option>)}
            </select>
          </label>
          <label className="f">Only owners of (optional)
            <select value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })}>
              <option value="">Any model</option>
              {segs?.models.map((m: string) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <div className="row wrap-row" style={{ gap: 6, marginBottom: 12 }}>
            {TEMPLATES.map(([n, s, b]) => <button key={n} className="btn sm ghost" onClick={() => setF({ ...f, subject: s, body: b })}>{n}</button>)}
          </div>
          <label className="f">Subject<input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></label>
          <label className="f">Message<textarea rows={6} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
          <p className="small muted" style={{ marginTop: -6, marginBottom: 12 }}>Use {"{{name}}"} for the customer&apos;s first name.</p>
          <div className="row" style={{ marginBottom: 14 }}>
            <label className="row small"><input type="checkbox" checked={f.email} onChange={(e) => setF({ ...f, email: e.target.checked })} /> Email</label>
            <label className="row small"><input type="checkbox" checked={!!f.text} onChange={(e) => setF({ ...f, text: e.target.checked })} /> SMS and WhatsApp</label>
            <label className="row small"><input type="checkbox" checked={f.push} onChange={(e) => setF({ ...f, push: e.target.checked })} /> Push</label>
            <span className="small muted">In-app always on</span>
          </div>
          {res.err && <p className="err">{res.err}</p>}
          {res.ok && <p className="ok">{res.ok}</p>}
          <button className="btn" onClick={send} disabled={res.busy}><Icon name="megaphone" size={18} /> {res.busy ? "Sending..." : `Send to ${f.model ? "matching" : count} customers`}</button>
        </div>
        <div className="card">
          <b>Sent</b>
          {hist.length === 0 && <p className="empty">No broadcasts yet.</p>}
          {hist.map((h) => (
            <div key={h.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
              <div className="row between small"><b>{h.subject}</b><span className="muted">{when(h.createdAt)}</span></div>
              <div className="small muted">{h.senderName} · {h.recipients} customers · {h.emailsQueued} emails{h.textsSent ? ` · ${h.textsSent} texts` : ""}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
