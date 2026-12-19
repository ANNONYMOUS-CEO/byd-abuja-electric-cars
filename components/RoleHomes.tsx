"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import JobCard from "./JobCard";
import { errMsg } from "@/lib/api";
import { LEAD_TYPES, NEXT_STATUS, STAGE_LABELS, ago, firstName } from "@/lib/format";
import { getSocket } from "@/lib/socket";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

function Hello({ sub }: { sub: string }) {
  const user = useStaff((s) => s.user);
  const h = new Date().getHours();
  return (
    <div style={{ marginBottom: 18 }}>
      <h1 style={{ fontSize: 26 }}>Good {h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"}, {firstName(user?.name)}</h1>
      <p className="muted">{sub}</p>
    </div>
  );
}

function Quick({ items }: { items: [string, string, string][] }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 10, marginBottom: 20 }}>
      {items.map(([href, label, icon]) => (
        <Link key={href} href={href} className="card" style={{ textAlign: "center", padding: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--accent-soft)", color: "var(--accent-ink)", display: "grid", placeItems: "center", margin: "0 auto 6px" }}><Icon name={icon} /></div>
          <b className="small">{label}</b>
        </Link>
      ))}
    </div>
  );
}

// ---------- Sales: who do I call today? ----------
export function SalesHome() {
  const ops = useOps();
  const router = useRouter();
  const { token, user } = useStaff();
  const [leads, setLeads] = useState<any[] | null>(null);
  const [mine, setMine] = useState(0);
  const [err, setErr] = useState("");
  const load = () => { ops.get("/leads").then((r) => setLeads(r.data)); ops.get("/customers", { params: { mine: true } }).then((r) => setMine(r.data.length)); };
  useEffect(() => {
    load();
    if (!token) return;
    const s = getSocket(token); s.on("lead:new", load);
    return () => { s.off("lead:new", load); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (fn: () => Promise<any>) => { setErr(""); try { await fn(); load(); } catch (e) { setErr(errMsg(e)); } };
  const toCall = (leads || []).filter((l) => l.stage === "new" && (!l.staffId || l.staffId === user?.id));
  const following = (leads || []).filter((l) => l.staffId === user?.id && ["contacted", "test_drive", "negotiation", "reserved"].includes(l.stage));
  return (
    <>
      <Hello sub={toCall.length ? `${toCall.length} new request${toCall.length > 1 ? "s" : ""} to call. ${mine} customers in your list.` : `You're all caught up. ${mine} customers in your list.`} />
      <Quick items={[["/ops/customers/new", "Register customer", "plus"], ["/ops/scan", "Scan QR", "scan"], ["/ops/broadcast", "Message my customers", "megaphone"]]} />
      {err && <p className="err">{err}</p>}
      <h3 style={{ marginBottom: 10 }}>Call now</h3>
      {!leads ? <div className="spinner" /> : toCall.length === 0 ? <div className="card empty">No new requests. New website requests appear here instantly.</div> : (
        <div className="grid g2">
          {toCall.map((l) => (
            <div key={l.id} className="card">
              <div className="row between"><b>{l.name}</b><span className="chip blue">{LEAD_TYPES[l.type] || l.type}</span></div>
              <div className="small muted">{l.model || "No model given"} · {l.source} · {ago(l.createdAt)}</div>
              {l.message && <p className="small" style={{ marginTop: 6 }}>{l.message}</p>}
              <div className="row wrap-row" style={{ marginTop: 10, gap: 6 }}>
                <a className="btn sm" href={`tel:${l.phone}`} onClick={() => act(() => ops.patch(`/leads/${l.id}`, { claim: true, stage: "contacted" }))}><Icon name="phone" size={16} /> Call</a>
                <a className="btn sm ghost" href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "234")}`} target="_blank" rel="noreferrer" onClick={() => act(() => ops.patch(`/leads/${l.id}`, { claim: true, stage: "contacted" }))}><Icon name="whatsapp" size={16} /> WhatsApp</a>
                <button className="btn sm ghost" onClick={() => act(async () => { const r = await ops.post(`/leads/${l.id}/convert`); router.push(`/ops/customers/${r.data.customerId}`); })}>Register as customer</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="row between" style={{ margin: "24px 0 10px" }}><h3>Following up</h3><Link href="/ops/leads" className="small" style={{ color: "var(--accent-ink)" }}>All buyers</Link></div>
      {following.length === 0 ? <div className="card empty">Nothing in progress.</div> : (
        <div className="card" style={{ padding: 0 }}>
          {following.map((l) => (
            <Link key={l.id} href="/ops/leads" className="row between" style={{ padding: "12px 16px", borderBottom: "1px solid var(--line)" }}>
              <span><b>{l.name}</b><br /><span className="small muted">{l.model}</span></span>
              <span className="chip">{STAGE_LABELS[l.stage]}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

// ---------- Service advisor / front desk: what needs me now? ----------
export function ServiceHome() {
  const ops = useOps();
  const { token, user } = useStaff();
  const [list, setList] = useState<any[] | null>(null);
  const [err, setErr] = useState("");
  const load = () => ops.get("/bookings", { params: { status: "open" } }).then((r) => setList(r.data));
  useEffect(() => {
    load();
    if (!token) return;
    const s = getSocket(token); s.on("booking:new", load); s.on("booking:updated", load);
    return () => { s.off("booking:new", load); s.off("booking:updated", load); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = async (b: any) => { setErr(""); try { await ops.post(`/bookings/${b.id}/status`, { status: NEXT_STATUS[b.status] }); load(); } catch (e) { setErr(errMsg(e)); } };
  const waiting = (list || []).filter((b) => b.status === "booked");
  const working = (list || []).filter((b) => b.status !== "booked");
  const canAct = user?.role !== "frontdesk";
  return (
    <>
      <Hello sub={waiting.length ? `${waiting.length} booking${waiting.length > 1 ? "s" : ""} waiting for you. ${working.length} in the workshop.` : `No one waiting. ${working.length} in the workshop.`} />
      <Quick items={[["/ops/scan", "Scan to check in", "scan"], ["/ops/customers/new", "Register walk-in", "plus"], ["/ops/customers", "Find customer", "users"]]} />
      {err && <p className="err">{err}</p>}
      <h3 style={{ marginBottom: 10 }}>Waiting to be accepted</h3>
      {!list ? <div className="spinner" /> : waiting.length === 0 ? <div className="card empty">All clear. New bookings will ring your phone.</div> : (
        <div className="grid g2">{waiting.map((b) => <JobCard key={b.id} b={b} big onNext={canAct ? () => next(b) : undefined} onOpen={() => (location.href = `/ops/bookings?open=${b.id}`)} />)}</div>
      )}
      <div className="row between" style={{ margin: "24px 0 10px" }}><h3>In the workshop</h3><Link href="/ops/bookings" className="small" style={{ color: "var(--accent-ink)" }}>Full board</Link></div>
      {working.length === 0 ? <div className="card empty">No cars in the workshop.</div> : (
        <div className="grid g2">{working.map((b) => <JobCard key={b.id} b={b} onNext={canAct ? () => next(b) : undefined} onOpen={() => (location.href = `/ops/bookings?open=${b.id}`)} />)}</div>
      )}
    </>
  );
}

// ---------- Technician: only my jobs ----------
export function TechHome() {
  const ops = useOps();
  const { token } = useStaff();
  const [list, setList] = useState<any[] | null>(null);
  const load = () => ops.get("/bookings", { params: { status: "open" } }).then((r) => setList(r.data));
  useEffect(() => {
    load();
    if (!token) return;
    const s = getSocket(token); s.on("booking:assigned", load); s.on("booking:updated", load);
    return () => { s.off("booking:assigned", load); s.off("booking:updated", load); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <Hello sub={list ? `${list.length} job${list.length === 1 ? "" : "s"} assigned to you.` : "Loading your jobs..."} />
      {!list ? <div className="spinner" /> : list.length === 0 ? <div className="card empty">No jobs assigned yet.</div> : (
        <div className="grid">{list.map((b) => <JobCard key={b.id} b={b} big onNext={async () => { await ops.post(`/bookings/${b.id}/status`, { status: NEXT_STATUS[b.status] }); load(); }} />)}</div>
      )}
    </>
  );
}
