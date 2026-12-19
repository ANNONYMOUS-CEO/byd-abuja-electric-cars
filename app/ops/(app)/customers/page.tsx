"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";

export default function Customers() {
  const ops = useOps();
  const user = useStaff((s) => s.user);
  const [list, setList] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(user?.role === "sales");
  useEffect(() => {
    const t = setTimeout(() => ops.get("/customers", { params: { q, mine } }).then((r) => setList(r.data)), 250);
    return () => clearTimeout(t);
  }, [q, mine]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="ops-top">
        <h1>Customers</h1>
        <Link href="/ops/customers/new" className="btn"><Icon name="plus" size={18} /> New customer</Link>
      </div>
      <div className="row wrap-row" style={{ marginBottom: 14 }}>
        <input className="input" style={{ marginTop: 0, maxWidth: 380 }} placeholder="Search name, phone, plate or Owner ID" value={q} onChange={(e) => setQ(e.target.value)} />
        {user?.role !== "sales" && (
          <div className="row" style={{ gap: 6 }}>
            <button className={`btn sm ${!mine ? "" : "ghost"}`} onClick={() => setMine(false)}>All customers</button>
            <button className={`btn sm ${mine ? "" : "ghost"}`} onClick={() => setMine(true)}>My customers</button>
          </div>
        )}
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {!list ? <div className="spinner" /> : list.length === 0 ? <div className="empty">No customers found.</div> : (
          <table className="t resp">
            <thead><tr><th>Customer</th><th>Owner ID</th><th>Car</th><th>Package</th><th>Advisor</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} style={{ cursor: "pointer" }}>
                  <td><Link href={`/ops/customers/${c.id}`}><b>{c.name}</b><div className="small muted">{c.phone}</div></Link></td>
                  <td><Link href={`/ops/customers/${c.id}`}><code style={{ fontWeight: 700 }}>{c.ownerId}</code></Link></td>
                  <td>{c.vehicles?.[0]?.model}<div className="small muted">{c.vehicles?.[0]?.plate}</div></td>
                  <td>{c.package ? <span className={`chip ${c.package.tier === "black" ? "dark" : "amber"}`}>{c.package.planName}</span> : <span className="chip">None</span>}</td>
                  <td className="small">{c.staffName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
