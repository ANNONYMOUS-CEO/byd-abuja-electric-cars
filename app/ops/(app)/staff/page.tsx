"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { errMsg } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/format";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

export default function Staff() {
  const ops = useOps();
  const me = useStaff((s) => s.user);
  const mgr = me && ["md", "manager"].includes(me.role);
  const [list, setList] = useState<any[] | null>(null);
  const [f, setF] = useState<any>(null);
  const [err, setErr] = useState("");
  const load = () => ops.get("/staff").then((r) => setList(r.data));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = async (id: string, body: any) => { try { await ops.patch(`/staff/${id}`, body); load(); } catch (e) { setErr(errMsg(e)); } };
  const add = async () => { try { await ops.post("/staff", f); setF(null); load(); } catch (e) { setErr(errMsg(e)); } };
  return (
    <>
      <div className="ops-top"><div><h1>Staff</h1><p className="muted small">Every staff member has their own account and their own customers. &quot;On duty&quot; advisors get the ringing booking alerts and calls.</p></div>
        {mgr && <button className="btn" onClick={() => setF({ name: "", email: "", phone: "", role: "sales", password: "" })}><Icon name="plus" size={18} /> Add staff</button>}</div>
      {err && <p className="err">{err}</p>}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {!list ? <div className="spinner" /> : (
          <table className="t resp">
            <thead><tr><th>Name</th><th>Role</th><th>Customers</th><th>Alerts</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.name}</b><div className="small muted">{s.email} · {s.phone}</div></td>
                  <td className="small">{ROLE_LABELS[s.role]}</td>
                  <td>{s.customers}</td>
                  <td>{["service", "manager", "md"].includes(s.role) ? (
                    <button className={`btn sm ${s.onDuty ? "" : "ghost"}`} disabled={!mgr && s.id !== me?.id} onClick={() => patch(s.id, { onDuty: !s.onDuty })}>{s.onDuty ? "On duty" : "Off duty"}</button>
                  ) : <span className="small muted">–</span>}</td>
                  <td>{mgr && s.id !== me?.id ? <button className="btn sm ghost" onClick={() => patch(s.id, { active: !s.active })}>{s.active ? "Disable" : "Enable"}</button> : <span className="chip green">Active</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {f && (
        <div className="sheet" onClick={() => setF(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>Add a staff member</h3>
            {[["name", "Full name"], ["email", "Work email"], ["phone", "Phone (for alert calls)"], ["password", "Temporary password"]].map(([k, l]) => (
              <label key={k} className="f">{l}<input type={k === "password" ? "text" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
            ))}
            <label className="f">Role<select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              {Object.entries(ROLE_LABELS).filter(([k]) => k !== "md" || me?.role === "md").map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></label>
            <div className="row"><button className="btn" onClick={add}>Add</button><button className="btn ghost" onClick={() => setF(null)}>Cancel</button></div>
          </div>
        </div>
      )}
    </>
  );
}
