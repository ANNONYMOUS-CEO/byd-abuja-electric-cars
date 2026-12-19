"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import { errMsg } from "@/lib/api";
import { STATUS_FLOW, STATUS_LABELS, ago, naira, when } from "@/lib/format";
import { getSocket } from "@/lib/socket";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

const NEXT: Record<string, string> = { booked: "accepted", accepted: "checked_in", checked_in: "in_service", in_service: "ready", ready: "collected" };
const NEXT_LABEL: Record<string, string> = { booked: "Accept", accepted: "Check in", checked_in: "Start service", in_service: "Mark ready", ready: "Collected" };

export default function Bookings() {
  const ops = useOps();
  const { token, user } = useStaff();
  const params = useSearchParams();
  const [list, setList] = useState<any[] | null>(null);
  const [open, setOpen] = useState<any>(null);
  const [techs, setTechs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const desk = user && ["md", "manager", "service", "technician"].includes(user.role);

  const load = () => ops.get("/bookings", { params: { status: "open" } }).then((r) => {
    setList(r.data);
    const id = params.get("open");
    if (id) { const b = r.data.find((x: any) => x.id === id); if (b) setOpen(b); else ops.get(`/bookings/${id}`).then((x) => setOpen(x.data)).catch(() => {}); }
  });
  useEffect(() => {
    load();
    ops.get("/staff").then((r) => setTechs(r.data.filter((s: any) => ["technician", "service"].includes(s.role))));
    if (!token) return;
    const s = getSocket(token);
    const refresh = (p: any) => { load(); setOpen((o: any) => (o && p?.booking?.id === o.id ? p.booking : o)); };
    s.on("booking:new", refresh); s.on("booking:updated", refresh);
    return () => { s.off("booking:new", refresh); s.off("booking:updated", refresh); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = async (b: any, status: string) => {
    setErr("");
    try { const r = await ops.post(`/bookings/${b.id}/status`, { status }); setOpen(r.data); load(); } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <>
      <div className="ops-top"><div><h1>Service bookings</h1><p className="muted small">Live board. New bookings ring every service advisor&apos;s phone.</p></div></div>
      {err && <p className="err">{err}</p>}
      {!list ? <div className="spinner" /> : (
        <div className="kanban">
          {STATUS_FLOW.slice(0, 5).map((st) => {
            const items = list.filter((b) => b.status === st);
            return (
              <div className="col" key={st}>
                <h4><span>{STATUS_LABELS[st]}</span><span>{items.length}</span></h4>
                {items.map((b) => (
                  <div key={b.id} className={`job ${st === "booked" ? "ringing" : ""}`} onClick={() => setOpen(b)} style={{ cursor: "pointer" }}>
                    <div className="row between"><b>{b.serviceLabel}</b>{b.coverage?.covered && <span className="chip green">Package</span>}</div>
                    <div>{b.customerName}</div>
                    <div className="small muted">{b.vehicle?.model}{b.ownerId ? ` · ${b.ownerId}` : " · website"}</div>
                    <div className="small muted" style={{ marginTop: 4 }}>
                      {b.mode === "come_to_me" ? <span className="chip red">Go to customer</span> : b.mode === "now" ? "Coming now" : when(b.scheduledAt)} · {ago(b.createdAt)}
                    </div>
                    {b.assignedName && st !== "booked" && <div className="small" style={{ marginTop: 4 }}>Advisor: {b.assignedName}{b.technicianName ? ` · Tech: ${b.technicianName}` : ""}</div>}
                    {desk && <button className="btn sm block" style={{ marginTop: 8 }} onClick={(e) => { e.stopPropagation(); move(b, NEXT[st]); }}>{NEXT_LABEL[st]}</button>}
                  </div>
                ))}
                {items.length === 0 && <p className="small muted" style={{ padding: 8 }}>Nothing here.</p>}
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="sheet" onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div className="row between">
              <div><h3 style={{ fontSize: 20 }}>{open.serviceLabel} · {open.ref}</h3><span className="chip">{STATUS_LABELS[open.status]}</span></div>
              <button className="btn ghost sm" onClick={() => setOpen(null)} aria-label="Close"><Icon name="x" size={16} /></button>
            </div>
            <div className="card" style={{ marginTop: 14, boxShadow: "none" }}>
              <b>{open.customerName}</b> · <a href={`tel:${open.customerPhone}`} style={{ color: "var(--accent-ink)" }}>{open.customerPhone}</a>
              <div className="small muted">{open.vehicle?.model} {open.vehicle?.plate ? `· ${open.vehicle.plate}` : ""} {open.ownerId ? `· Owner ID ${open.ownerId}` : ""}</div>
              {!open.customerId && (
                <div className="row wrap-row" style={{ marginTop: 8, gap: 6 }}>
                  {open.matchedOwnerId ? <span className="chip amber">Phone matches {open.matchedOwnerId}: ask for their QR to use their package</span> : <span className="chip blue">New from the website (no account)</span>}
                  <button className="btn sm" onClick={async () => { try { const r = await ops.post(`/bookings/${open.id}/register`); setOpen({ ...open, customerId: r.data.customerId, ownerId: r.data.ownerId }); load(); } catch (e) { setErr(errMsg(e)); } }}>
                    {open.matchedOwnerId ? `Link to ${open.matchedOwnerId}` : "Register as customer"}
                  </button>
                </div>
              )}
              <div className="small" style={{ marginTop: 6 }}>{open.mode === "come_to_me" ? "Customer needs help where they are" : open.mode === "now" ? "Customer is coming now" : `Booked for ${when(open.scheduledAt)}`}</div>
              {open.location?.lat && <a className="btn sm" style={{ marginTop: 8 }} href={`https://maps.google.com/?q=${open.location.lat},${open.location.lng}`} target="_blank" rel="noreferrer"><Icon name="pin" size={16} /> Open customer location</a>}
              {open.notes && <p className="small" style={{ marginTop: 8 }}>&ldquo;{open.notes}&rdquo;</p>}
            </div>
            <div className="card" style={{ marginTop: 10, boxShadow: "none" }}>
              <div className="row between small"><b>{open.document.type === "voucher" ? "Voucher" : open.document.type === "estimate" ? "Estimate" : "Invoice"} {open.document.number}</b>
                <b>{open.coverage?.covered ? `Package (${open.coverage.planName})` : open.document.type === "estimate" ? "Quote after inspection" : naira(open.document.total)}</b></div>
            </div>
            {desk && techs.length > 0 && open.status !== "booked" && (
              <label className="f" style={{ marginTop: 12 }}>Assign technician
                <select value={open.technicianId || ""} onChange={async (e) => { const r = await ops.post(`/bookings/${open.id}/assign`, { staffId: e.target.value }); setOpen(r.data); }}>
                  <option value="">Choose...</option>
                  {techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
            )}
            <div className="tracker" style={{ marginTop: 14 }}>
              {open.timeline.map((t: any, i: number) => (
                <div key={i} className="st done"><b className="small">{STATUS_LABELS[t.status]}</b><div className="small muted">{when(t.at)} · {t.by}</div></div>
              ))}
            </div>
            {desk && NEXT[open.status] && (
              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn" style={{ flex: 1 }} onClick={() => move(open, NEXT[open.status])}>{NEXT_LABEL[open.status]}</button>
                {open.status === "booked" && <button className="btn ghost" onClick={() => move(open, "cancelled")}>Cancel</button>}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
