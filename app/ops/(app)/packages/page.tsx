"use client";
import { useEffect, useState } from "react";
import { naira } from "@/lib/format";
import { useOps } from "@/lib/useOps";

const LABEL: Record<string, string> = { maintenance: "Maintenance visits", fluids: "Fluid replacements", car_wash: "Car washes",
  roadside: "Roadside assistance", inspection: "Electric-system checks", ac_service: "AC services", charging: "Charging sessions" };

export default function Packages() {
  const ops = useOps();
  const [plans, setPlans] = useState<any[] | null>(null);
  useEffect(() => { ops.get("/packages/plans").then((r) => setPlans(r.data)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="ops-top"><div><h1>After-sales packages</h1><p className="muted small">Sell a package from any customer&apos;s page. Every benefit is tracked and deducted automatically when a job is collected.</p></div></div>
      {!plans ? <div className="spinner" /> : (
        <div className="grid g2">
          {plans.map((p) => (
            <div key={p.id} className={`plan ${p.tier}`}>
              <div className="row between"><b>{p.name}</b><span className={`chip ${p.tier === "black" ? "dark" : "amber"}`}>{p.tier === "black" ? "Black card" : "Gold card"}</span></div>
              <div className="price">{naira(p.price)}</div>
              <div className="small" style={{ opacity: .75 }}>{p.durationMonths} months</div>
              <ul>
                {p.benefits.map((b: any) => <li key={b.key}><span>{LABEL[b.key]}</span><b>{b.qty}</b></li>)}
                {Object.entries(p.discounts || {}).map(([k, v]) => <li key={k}><span>{k === "nextCar" ? "Next car discount" : `${k[0].toUpperCase()}${k.slice(1)} discount`}</span><b>{String(v)}%</b></li>)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
