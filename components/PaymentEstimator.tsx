"use client";
import Link from "next/link";
import { useState } from "react";
import { naira } from "@/lib/format";

// Rough monthly payment so buyers can see the car is within reach. Rate is editable; real terms come from partner banks.
export default function PaymentEstimator() {
  const [price, setPrice] = useState(42000000);
  const [dep, setDep] = useState(30);
  const [months, setMonths] = useState(36);
  const [rate, setRate] = useState(28);
  const principal = price * (1 - dep / 100);
  const r = rate / 100 / 12;
  const monthly = r ? (principal * r) / (1 - Math.pow(1 + r, -months)) : principal / months;
  return (
    <div className="card" style={{ padding: 22 }}>
      <label className="f">Car price: <b>{naira(price)}</b><input type="range" min={25000000} max={120000000} step={500000} value={price} onChange={(e) => setPrice(+e.target.value)} /></label>
      <label className="f">Deposit: <b>{dep}%</b> ({naira(price * dep / 100)})<input type="range" min={10} max={70} step={5} value={dep} onChange={(e) => setDep(+e.target.value)} /></label>
      <label className="f">Spread over: <b>{months} months</b><input type="range" min={12} max={60} step={6} value={months} onChange={(e) => setMonths(+e.target.value)} /></label>
      <label className="f">Interest rate (yearly %)<input type="number" value={rate} onChange={(e) => setRate(+e.target.value || 0)} /></label>
      <div className="kpi" style={{ background: "var(--accent-soft)", borderColor: "#bfe9da" }}><span>About</span><b style={{ color: "var(--accent-ink)" }}>{naira(monthly)} a month</b></div>
      <p className="small muted" style={{ margin: "10px 0" }}>An illustration only. Real terms depend on our partner banks and your approval.</p>
      <Link className="btn" href="/contact?type=quote&model=Payment%20plan">Ask about payment plans</Link>
    </div>
  );
}
