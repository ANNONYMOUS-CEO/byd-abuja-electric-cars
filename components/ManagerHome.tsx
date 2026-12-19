"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSocket } from "@/lib/socket";
import { STAGE_LABELS, STATUS_LABELS, ROLE_LABELS, ago, firstName, short } from "@/lib/format";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

export default function ManagerHome() {
  const ops = useOps();
  const { user, token } = useStaff();
  const [d, setD] = useState<any>(null);
  const load = () => ops.get("/dashboard").then((r) => setD(r.data));
  useEffect(() => {
    load();
    if (!token) return;
    const s = getSocket(token);
    s.on("booking:new", load); s.on("booking:updated", load); s.on("lead:new", load);
    return () => { s.off("booking:new", load); s.off("booking:updated", load); s.off("lead:new", load); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <div className="spinner" />;
  const k = d.kpis;
  const mgr = ["md", "manager"].includes(d.role);
  const maxStage = Math.max(1, ...d.pipeline.map((p: any) => p.count));
  const maxSvc = Math.max(1, ...d.services.map((p: any) => p.count));
  const hour = new Date().getHours();

  return (
    <>
      <div className="ops-top">
        <div>
          <h1>Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, {user?.role === "md" ? "MD" : firstName(user?.name)}</h1>
          <p className="muted small">{mgr ? "Here's the whole business today." : `${ROLE_LABELS[d.role]} view`}</p>
        </div>
        <Link href="/ops/customers/new" className="btn"><Icon name="plus" size={18} /> New customer</Link>
      </div>

      {k.waiting > 0 && (
        <Link href="/ops/bookings" className="card row between" style={{ borderColor: "#f3c0c0", background: "#fff6f6", marginBottom: 16 }}>
          <span className="row"><Icon name="bell" /><b>{k.waiting} booking{k.waiting > 1 ? "s" : ""} waiting to be accepted</b></span>
          <span className="btn sm danger">Open</span>
        </Link>
      )}

      <div className="grid g4">
        <div className="kpi"><span>Customers</span><b>{k.customers}</b><div className="small muted">+{k.newCustomersMonth} this month</div></div>
        <div className="kpi"><span>Open buyer leads</span><b>{k.openLeads}</b><div className="small muted">{k.carsSoldMonth} cars sold this month</div></div>
        <div className="kpi"><span>Open service jobs</span><b>{k.openJobs}</b><div className="small muted">{k.bookingsToday} booked today</div></div>
        <div className="kpi"><span>Avg. response</span><b>{k.avgResponseMin != null ? `${k.avgResponseMin} min` : "–"}</b><div className="small muted">Booking to accepted</div></div>
        {mgr && <div className="kpi"><span>Active packages</span><b>{k.activePackages}</b><div className="small muted">{short(k.packageRevenueMonth)} sold this month</div></div>}
        {mgr && <div className="kpi"><span>Package revenue</span><b>{short(k.packageRevenueTotal)}</b><div className="small muted">All time</div></div>}
        {mgr && <div className="kpi"><span>Service revenue</span><b>{short(k.serviceRevenue)}</b><div className="small muted">Collected jobs</div></div>}
        <div className="kpi"><span>Customer rating</span><b>{k.rating ? `${k.rating} ★` : "–"}</b><div className="small muted">After service</div></div>
      </div>

      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="row between"><b>Buyers pipeline</b><Link href="/ops/leads" className="small" style={{ color: "var(--accent-ink)" }}>Open</Link></div>
          {d.pipeline.map((p: any) => (
            <div className="hbar" key={p.stage}><span>{STAGE_LABELS[p.stage]}</span><div className="bar-meter"><i style={{ width: `${(p.count / maxStage) * 100}%`, background: p.stage === "lost" ? "#c9d1d7" : undefined }} /></div><b>{p.count}</b></div>
          ))}
        </div>
        <div className="card">
          <b>Most booked services</b>
          {d.services.length === 0 && <p className="empty">No bookings yet.</p>}
          {d.services.slice(0, 7).map((s: any) => (
            <div className="hbar" key={s.label}><span>{s.label}</span><div className="bar-meter"><i style={{ width: `${(s.count / maxSvc) * 100}%` }} /></div><b>{s.count}</b></div>
          ))}
        </div>
      </div>

      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="row between"><b>Latest bookings</b><Link href="/ops/bookings" className="small" style={{ color: "var(--accent-ink)" }}>All</Link></div>
          {d.recentBookings.map((b: any) => (
            <Link key={b.id} href={`/ops/bookings?open=${b.id}`} className="row between" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
              <span><b>{b.customerName}</b> <span className="muted small">· {b.serviceLabel}</span><br /><span className="small muted">{b.ref} · {ago(b.createdAt)}</span></span>
              <span className={`chip ${b.status === "booked" ? "red" : b.status === "collected" ? "" : "green"}`}>{STATUS_LABELS[b.status]}</span>
            </Link>
          ))}
        </div>
        {mgr && (
          <div className="card">
            <b>Staff performance</b>
            <table className="t" style={{ marginTop: 8 }}>
              <thead><tr><th>Staff</th><th>Customers</th><th>Cars</th><th>Packages</th><th>Jobs</th></tr></thead>
              <tbody>
                {d.staff.filter((s: any) => s.role !== "md").map((s: any) => (
                  <tr key={s.id}><td><b>{s.name}</b><div className="small muted">{ROLE_LABELS[s.role]}</div></td><td>{s.customers}</td><td>{s.leadsSold}</td><td>{s.packagesSold}</td><td>{s.jobsAccepted}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
