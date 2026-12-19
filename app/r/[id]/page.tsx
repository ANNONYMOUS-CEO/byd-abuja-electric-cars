"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { api, errMsg } from "@/lib/api";
import { COMPANY } from "@/lib/company";
import { STATUS_FLOW, STATUS_LABELS, naira, when } from "@/lib/format";
import { trackSocket } from "@/lib/socket";

// Live tracking for anyone who booked from the website (no account needed; private link).
export default function Track({ params, searchParams }: { params: { id: string }; searchParams: { t?: string } }) {
  const [b, setB] = useState<any>(null);
  const [err, setErr] = useState("");
  const t = searchParams.t || "";
  useEffect(() => {
    const load = () => api.get(`/public/track/${params.id}`, { params: { t } }).then((r) => setB(r.data)).catch((e) => setErr(errMsg(e)));
    load();
    const s = trackSocket(params.id, t);
    s.on("booking:updated", load);
    return () => { s.disconnect(); };
  }, [params.id, t]);
  if (err) return <div className="flow"><p className="err">{err}</p><Link href="/" className="btn" style={{ marginTop: 12 }}>Home</Link></div>;
  if (!b) return <div className="spinner" />;
  const idx = STATUS_FLOW.indexOf(b.status);
  const d = b.document;
  return (
    <div className="owner-shell">
      <div className="owner-top" style={{ paddingBottom: 26 }}>
        <div className="row"><span className="brand-mark"><Icon name="bolt" size={16} stroke={2.4} /></span><b>{COMPANY.name}</b></div>
        <h1 style={{ fontSize: 26, marginTop: 20 }}>{b.serviceLabel}</h1>
        <p style={{ color: "#a9b8c1" }}>Hello {b.firstName} · {b.ref} · {b.mode === "come_to_me" ? "We come to you" : b.mode === "now" ? "Coming now" : when(b.scheduledAt)}</p>
      </div>
      <div style={{ padding: 16 }} className="grid">
        <div className="card">
          <b>Live status</b>
          <div className="tracker" style={{ marginTop: 14 }}>
            {(b.status === "cancelled" ? ["cancelled"] : STATUS_FLOW).map((s: string, i: number) => {
              const ev = b.timeline.find((x: any) => x.status === s);
              return (
                <div key={s} className={`st ${i < idx ? "done" : i === idx ? "now" : ""}`}>
                  <b style={{ color: i <= idx ? "var(--text)" : "var(--mut)" }}>{STATUS_LABELS[s]}</b>
                  {ev && <div className="small muted">{when(ev.at)}{s === "accepted" && b.assignedName ? ` · ${b.assignedName}` : ""}</div>}
                  {i === idx && s === "booked" && <div className="small" style={{ color: "var(--warn)" }}>Waiting for an advisor to accept...</div>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="doc">
          <div className="row between"><b>{d.type === "estimate" ? "Booking" : d.type === "voucher" ? "Voucher" : "Invoice"} {d.number}</b><b>{d.type === "estimate" ? "Price after inspection" : naira(d.total)}</b></div>
          <p className="small muted">{b.vehicle?.model}{b.vehicle?.plate ? ` · ${b.vehicle.plate}` : ""}{d.vat ? " · includes 7.5% VAT" : ""}</p>
          <p className="small" style={{ marginTop: 10 }}>{b.company.address}</p>
          <div className="row" style={{ marginTop: 8 }}>
            <a className="btn sm" href={b.company.mapsUrl}><Icon name="pin" size={16} /> Directions</a>
            <a className="btn sm ghost" href={`tel:${b.company.phone}`}><Icon name="phone" size={16} /> Call</a>
          </div>
        </div>
        {b.ownerId && <Link className="btn ghost" href={`/o/${b.ownerId}`}>Open my owner account</Link>}
      </div>
    </div>
  );
}
