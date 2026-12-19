"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { authed, errMsg } from "@/lib/api";
import { STATUS_FLOW, STATUS_LABELS, naira, when } from "@/lib/format";
import { getSocket } from "@/lib/socket";
import { getOwnerToken } from "@/store/auth";

const DOC_TITLE: Record<string, string> = { voucher: "Service voucher", invoice: "Invoice", estimate: "Booking (price after inspection)" };

export default function BookingPage({ params, searchParams }: { params: { ownerId: string; bookingId: string }; searchParams: { new?: string } }) {
  const ownerId = decodeURIComponent(params.ownerId).toUpperCase();
  const [token, setToken] = useState<string | null>(null);
  const [b, setB] = useState<any>(null);
  const [err, setErr] = useState("");
  const [stars, setStars] = useState(0);
  const [rated, setRated] = useState(false);

  const load = useCallback(async (t: string) => {
    try { const r = await authed(t).get(`/owner/bookings/${params.bookingId}`); setB(r.data); setRated(!!r.data.rating); }
    catch (e) { setErr(errMsg(e)); }
  }, [params.bookingId]);

  useEffect(() => {
    const t = getOwnerToken(ownerId);
    if (!t) { setErr("Please open your Owner page first to confirm it's you."); return; }
    setToken(t); load(t);
    const s = getSocket(t);
    const on = (p: any) => { if (p.booking?.id === params.bookingId) setB((old: any) => ({ ...old, ...p.booking })); };
    s.on("booking:updated", on);
    return () => { s.off("booking:updated", on); };
  }, [ownerId, params.bookingId, load]);

  if (err) return <div className="owner-shell" style={{ padding: 20 }}><p className="err">{err}</p><Link className="btn" href={`/o/${ownerId}`} style={{ marginTop: 12 }}>Open my Owner page</Link></div>;
  if (!b) return <div className="spinner" />;

  const idx = STATUS_FLOW.indexOf(b.status);
  const d = b.document;
  const isNew = searchParams.new === "1";

  return (
    <div className="owner-shell">
      <div className="owner-top no-print" style={{ paddingBottom: 26 }}>
        <Link href={`/o/${ownerId}`} className="small row" style={{ color: "#a9b8c1" }}><Icon name="back" size={16} /> My account</Link>
        {isNew && <div className="chip" style={{ background: "#13332b", color: "#6ff0c6", marginTop: 16 }}><Icon name="check" size={14} /> Booked. The service team has been alerted.</div>}
        <h1 style={{ fontSize: 26, marginTop: 14 }}>{b.serviceLabel}</h1>
        <p style={{ color: "#a9b8c1" }}>{b.ref} · {b.mode === "come_to_me" ? "We come to you" : b.mode === "now" ? "Coming now" : when(b.scheduledAt)}</p>
      </div>

      <div style={{ padding: 16 }} className="grid">
        {b.status !== "cancelled" ? (
          <div className="card no-print">
            <b>Live status</b>
            <div className="tracker" style={{ marginTop: 14 }}>
              {STATUS_FLOW.map((s, i) => {
                const ev = b.timeline?.find((t: any) => t.status === s);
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
        ) : <div className="card"><span className="chip red">Cancelled</span></div>}

        <div className="doc">
          <div className="row between" style={{ alignItems: "flex-start" }}>
            <div><b style={{ fontSize: 18 }}>{DOC_TITLE[d.type]}</b><div className="small muted">{d.number} · {when(d.issuedAt)}</div></div>
            <div className="small" style={{ textAlign: "right" }}><b>{b.company.name}</b><br />{b.company.phone}</div>
          </div>
          <div className="small" style={{ margin: "14px 0" }}>
            <b>Billed to:</b> {b.owner.name} · {b.owner.ownerId}<br />
            <b>Vehicle:</b> {b.vehicle?.model} {b.vehicle?.plate ? `· ${b.vehicle.plate}` : ""}
          </div>
          <table>
            <tbody>
              {d.items.map((it: any, i: number) => <tr key={i}><td>{it.label}</td><td>{naira(it.amount)}</td></tr>)}
              {d.vat > 0 && <tr><td className="muted">VAT 7.5%</td><td>{naira(d.vat)}</td></tr>}
              <tr><td><b>Total</b></td><td><b>{d.type === "estimate" ? "After inspection" : naira(d.total)}</b></td></tr>
            </tbody>
          </table>
          {b.coverage?.covered && <p className="ok">Covered by {b.coverage.planName}. Nothing to pay.</p>}
          <div className="card" style={{ marginTop: 14, padding: 14, boxShadow: "none" }}>
            <b className="small">{b.mode === "come_to_me" ? "Our team is coming to you" : "Where to go"}</b>
            <p className="small">{b.company.address}</p>
            <div className="row no-print" style={{ marginTop: 8 }}>
              <a className="btn sm" href={b.company.mapsUrl}><Icon name="pin" size={16} /> Directions</a>
              <a className="btn sm ghost" href={`tel:${b.company.phone}`}><Icon name="phone" size={16} /> Call</a>
              <button className="btn sm ghost" onClick={() => window.print()}><Icon name="printer" size={16} /> Save PDF</button>
            </div>
          </div>
        </div>

        {b.status === "collected" && (
          <div className="card no-print" style={{ textAlign: "center" }}>
            {rated ? <b>Thank you for your rating!</b> : (
              <>
                <b>How was your visit?</b>
                <div className="row" style={{ justifyContent: "center", margin: "10px 0" }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} style={{ background: "none", border: 0, fontSize: 32, color: n <= stars ? "#f5b301" : "#d3d9de", cursor: "pointer" }}>★</button>
                  ))}
                </div>
                <button className="btn" disabled={!stars} onClick={async () => { await authed(token).post(`/owner/bookings/${b.id}/rate`, { stars }); setRated(true); }}>Send rating</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
