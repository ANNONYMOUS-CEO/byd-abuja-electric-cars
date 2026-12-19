"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { API_URL, errMsg } from "@/lib/api";
import { STATUS_LABELS, day, firstName, naira, when } from "@/lib/format";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

const SERVICES = [["maintenance", "Maintenance"], ["car_wash", "Car wash"], ["ac_service", "AC service"], ["inspection", "Electric-system check"], ["charging", "Charging"], ["repair", "Repair"]];

export default function CustomerDetail({ params, searchParams }: { params: { id: string }; searchParams: { new?: string } }) {
  const ops = useOps();
  const user = useStaff((s) => s.user);
  const [c, setC] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [plan, setPlan] = useState("");
  const [svc, setSvc] = useState("maintenance");
  const [text, setText] = useState("");
  const [alsoEmail, setAlsoEmail] = useState(false);
  const mgr = user && ["md", "manager"].includes(user.role);

  const load = () => ops.get(`/customers/${params.id}`).then((r) => setC(r.data)).catch((e) => setMsg({ err: errMsg(e) }));
  useEffect(() => {
    load();
    ops.get("/packages/plans").then((r) => { setPlans(r.data); setPlan(r.data[0]?.id || ""); });
    if (mgr) ops.get("/staff").then((r) => setStaff(r.data));
  }, [params.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn: () => Promise<any>, ok: string) => {
    setMsg({});
    try { await fn(); setMsg({ ok }); load(); } catch (e) { setMsg({ err: errMsg(e) }); }
  };

  if (msg.err && !c) return <p className="err">{msg.err}</p>;
  if (!c) return <div className="spinner" />;
  const v = c.vehicles?.[0];

  return (
    <>
      <div className="ops-top">
        <div>
          <Link href="/ops/customers" className="small muted row"><Icon name="back" size={16} /> Customers</Link>
          <h1 style={{ marginTop: 6 }}>{c.name}</h1>
          <p className="muted small">{c.phone}{c.email ? ` · ${c.email}` : ""} · advisor {c.staffName}</p>
        </div>
        <Link href={`/ops/customers/${c.id}/card`} className="btn"><Icon name="printer" size={18} /> Print sticker and card</Link>
      </div>
      {searchParams.new && <div className="card" style={{ background: "var(--accent-soft)", borderColor: "#bfe9da", marginBottom: 16 }}><b>Customer registered.</b> Their Owner ID is <code><b>{c.ownerId}</b></code>. Print their windscreen sticker and Owner Card, or share the QR on WhatsApp.</div>}
      {msg.ok && <p className="ok" style={{ marginBottom: 10 }}>{msg.ok}</p>}
      {msg.err && <p className="err" style={{ marginBottom: 10 }}>{msg.err}</p>}

      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="grid">
          <div className="card row" style={{ alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${API_URL}/api/customers/${c.id}/qr.png?v=${c.ownerId}`} alt="Owner QR" width={130} height={130} style={{ border: "1px solid var(--line)", borderRadius: 12 }} />
            <div>
              <div className="small muted">Owner ID</div>
              <div style={{ font: "800 24px ui-monospace, monospace", letterSpacing: ".06em" }}>{c.ownerId}</div>
              {c.ownerIdHistory?.length > 0 && <div className="small muted">Also works: {c.ownerIdHistory.join(", ")}</div>}
              <div className="row wrap-row" style={{ marginTop: 10, gap: 6 }}>
                <a className="btn sm" href={`https://wa.me/${c.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${firstName(c.name)}, here is your Owner page. Scan or open it any time to book service: ${c.qrUrl}`)}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> Send to customer</a>
                <a className="btn sm ghost" href={c.qrUrl} target="_blank" rel="noreferrer">Open owner page</a>
                <button className="btn sm ghost" onClick={() => confirm("Cancel this card? The current QR will stop working and a new Owner ID is issued.") && act(() => ops.post(`/customers/${c.id}/card/cancel`), "Old card cancelled. Print the new QR.")}>Lost card</button>
              </div>
            </div>
          </div>

          <div className="card">
            <b>Car</b>
            {(c.vehicles || []).map((x: any) => <p key={x.id} style={{ marginTop: 6 }}>{x.model} · <b>{x.plate}</b> {x.color ? `· ${x.color}` : ""}</p>)}
            {!v && <p className="muted small">No car added yet.</p>}
          </div>

          <div className="card">
            <div className="row between"><b>Package</b>{c.package && <span className={`chip ${c.package.tier === "black" ? "dark" : "amber"}`}>{c.package.tier === "black" ? "Black card" : "Gold card"}</span>}</div>
            {c.package ? (
              <>
                <p style={{ margin: "6px 0 10px" }}>{c.package.planName} · until {day(c.package.endDate)}</p>
                {c.package.benefits.map((b: any) => (
                  <div key={b.key} style={{ marginBottom: 8 }}>
                    <div className="row between small"><span>{b.label}</span><b>{b.total - b.used} of {b.total}</b></div>
                    <div className="bar-meter"><i style={{ width: `${((b.total - b.used) / b.total) * 100}%` }} /></div>
                  </div>
                ))}
              </>
            ) : <p className="muted small" style={{ margin: "6px 0 10px" }}>No active package.</p>}
            <div className="row" style={{ marginTop: 10 }}>
              <select className="input" style={{ marginTop: 0 }} value={plan} onChange={(e) => setPlan(e.target.value)}>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {naira(p.price)}</option>)}
              </select>
              <button className="btn" onClick={() => act(() => ops.post("/packages/sell", { customerId: c.id, planId: plan }), "Package activated. The customer has been notified.")}>Sell</button>
            </div>
          </div>
        </div>

        <div className="grid">
          <div className="card">
            <b>Book a service for this customer</b>
            <div className="row" style={{ marginTop: 10 }}>
              <select className="input" style={{ marginTop: 0 }} value={svc} onChange={(e) => setSvc(e.target.value)}>
                {SERVICES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <button className="btn" onClick={() => act(() => ops.post("/bookings", { customerId: c.id, service: svc, mode: "now" }), "Booked. The service desk has been alerted.")}>Book now</button>
            </div>
          </div>

          <div className="card">
            <b>Send a message</b>
            <p className="small muted" style={{ margin: "4px 0 8px" }}>Goes to {c.phone} by SMS and WhatsApp, and to their owner page.</p>
            <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Hello ${firstName(c.name)}, your car is ready for collection.`} />
            <div className="row between" style={{ marginTop: 8 }}>
              {c.email ? <label className="row small"><input type="checkbox" checked={alsoEmail} onChange={(e) => setAlsoEmail(e.target.checked)} /> Also email</label> : <span />}
              <button className="btn" disabled={text.trim().length < 2} onClick={() => act(async () => { const r = await ops.post(`/customers/${c.id}/message`, { body: text, email: alsoEmail }); setText(""); return r; }, "Message sent.")}>Send</button>
            </div>
            {(c.messages || []).slice(-3).reverse().map((m: any, i: number) => (
              <div key={i} className="small" style={{ borderTop: "1px solid var(--line)", paddingTop: 6, marginTop: 6 }}><span className="muted">{when(m.at)} · {m.byName}{m.texted ? "" : " · not delivered by text"}</span><br />{m.body}</div>
            ))}
          </div>

          <div className="card">
            <b>Service history</b>
            {c.bookings.length === 0 && <p className="muted small" style={{ marginTop: 6 }}>No bookings yet.</p>}
            {c.bookings.map((b: any) => (
              <Link key={b.id} href={`/ops/bookings?open=${b.id}`} className="row between small" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <span><b>{b.serviceLabel}</b> · {b.ref}<br /><span className="muted">{when(b.createdAt)} · {b.coverage?.covered ? "Package" : naira(b.document.total)}</span></span>
                <span className="chip">{STATUS_LABELS[b.status]}</span>
              </Link>
            ))}
          </div>

          {mgr && (
            <div className="card">
              <b>Reassign to another staff member</b>
              <div className="row" style={{ marginTop: 10 }}>
                <select className="input" style={{ marginTop: 0 }} defaultValue={c.staffId} id="reassign">
                  {staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button className="btn ghost" onClick={() => act(() => ops.post(`/customers/${c.id}/reassign`, { staffId: (document.getElementById("reassign") as HTMLSelectElement).value }), "Customer reassigned.")}>Save</button>
              </div>
            </div>
          )}
          <div className="card small muted">
            Consent to updates: <b>{c.consent?.marketing ? "Yes" : "No"}</b> (recorded {day(c.consent?.at)}). Registered {day(c.createdAt)}.
          </div>
        </div>
      </div>
    </>
  );
}
