"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { errMsg } from "@/lib/api";
import { STAGE_LABELS, ago } from "@/lib/format";
import { getSocket } from "@/lib/socket";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

const TYPE: Record<string, string> = { test_drive: "Test drive", quote: "Quote", video_walkaround: "Video walkaround", package: "Package",
  trade_in: "Trade-in", service: "Service", contact: "Enquiry" };
const STAGES = Object.keys(STAGE_LABELS);

export default function Leads() {
  const ops = useOps();
  const { token, user } = useStaff();
  const [list, setList] = useState<any[] | null>(null);
  const [filter, setFilter] = useState("open");
  const [err, setErr] = useState("");
  const router = useRouter();
  const load = () => ops.get("/leads").then((r) => setList(r.data));
  useEffect(() => {
    load();
    if (!token) return;
    const s = getSocket(token); s.on("lead:new", load);
    return () => { s.off("lead:new", load); };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = async (id: string, body: any) => { try { await ops.patch(`/leads/${id}`, body); load(); } catch (e) { setErr(errMsg(e)); } };
  const shown = (list || []).filter((l) => filter === "all" || (filter === "open" ? !["sold", "lost"].includes(l.stage) : l.stage === filter));
  return (
    <>
      <div className="ops-top"><div><h1>Buyers pipeline</h1><p className="muted small">Every website enquiry, walk-in and referral, with an owner and a next step.</p></div></div>
      <div className="row wrap-row" style={{ marginBottom: 14, gap: 6 }}>
        {["open", "new", "test_drive", "negotiation", "reserved", "sold", "lost", "all"].map((f) => (
          <button key={f} className={`btn sm ${filter === f ? "" : "ghost"}`} onClick={() => setFilter(f)}>{f === "open" ? "Open" : f === "all" ? "All" : STAGE_LABELS[f]}</button>
        ))}
      </div>
      {err && <p className="err">{err}</p>}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {!list ? <div className="spinner" /> : shown.length === 0 ? <div className="empty">No leads here.</div> : (
          <table className="t resp">
            <thead><tr><th>Buyer</th><th>Interest</th><th>Source</th><th>Owner</th><th>Stage</th></tr></thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.id}>
                  <td><b>{l.name}</b><div className="small"><a href={`tel:${l.phone}`} style={{ color: "var(--accent-ink)" }}>{l.phone}</a> · <a href={`https://wa.me/${l.phone.replace(/\D/g, "")}`} style={{ color: "var(--accent-ink)" }}>WhatsApp</a></div></td>
                  <td><span className="chip blue">{TYPE[l.type] || l.type}</span><div className="small" style={{ marginTop: 4 }}>{l.model}</div>{l.preferredDate && <div className="small muted">Wants {l.preferredDate}</div>}</td>
                  <td className="small">{l.source}<div className="muted">{ago(l.createdAt)}</div></td>
                  <td className="small">{l.staffName || <button className="btn sm" onClick={() => patch(l.id, { claim: true })}>Take it</button>}
                    <div style={{ marginTop: 6 }}>{l.customerId ? <Link href={`/ops/customers/${l.customerId}`} style={{ color: "var(--accent-ink)" }}>Customer record</Link>
                      : <button className="btn sm ghost" onClick={async () => { try { const r = await ops.post(`/leads/${l.id}/convert`); router.push(`/ops/customers/${r.data.customerId}`); } catch (e) { setErr(errMsg(e)); } }}>Register</button>}</div></td>
                  <td>
                    <select className="input" style={{ marginTop: 0, padding: "7px 8px" }} value={l.stage} onChange={(e) => patch(l.id, { stage: e.target.value, claim: !l.staffId && user?.role === "sales" })}>
                      {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
