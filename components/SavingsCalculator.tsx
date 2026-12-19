"use client";
import { useMemo, useState } from "react";
import { naira } from "@/lib/format";

// Petrol vs electric running costs in Naira. Every figure is editable; defaults are typical Abuja values.
export default function SavingsCalculator() {
  const [v, setV] = useState({ petrol: 1200, power: 209.5, km: 1200, kmPerL: 10, kwh: 16, years: 5, svcPetrol: 450000, svcEv: 150000, priceEv: "", pricePetrol: "" });
  const set = (k: string) => (e: any) => setV({ ...v, [k]: e.target.value === "" ? "" : Number(e.target.value) });
  const r = useMemo(() => {
    const kmYear = (Number(v.km) || 0) * 12;
    const petrolYear = (kmYear / (Number(v.kmPerL) || 1)) * (Number(v.petrol) || 0) + (Number(v.svcPetrol) || 0);
    const evYear = (kmYear * (Number(v.kwh) || 0) / 100) * (Number(v.power) || 0) + (Number(v.svcEv) || 0);
    const saving = petrolYear - evYear;
    const extra = (Number(v.priceEv) || 0) - (Number(v.pricePetrol) || 0);
    const payback = v.priceEv && v.pricePetrol ? (extra <= 0 ? "Right away" : saving > 0 ? `${(extra / saving).toFixed(1)} years` : "Not with these figures") : null;
    const scen = [0.8, 1, 1.25, 1.5].map((f) => {
      const p = (kmYear / (Number(v.kmPerL) || 1)) * (Number(v.petrol) || 0) * f + (Number(v.svcPetrol) || 0);
      return { price: (Number(v.petrol) || 0) * f, year: p - evYear };
    });
    return { petrolYear, evYear, saving, total: saving * (Number(v.years) || 1), payback, scen };
  }, [v]);
  const field = (k: string, label: string, step = 1) => (
    <label className="f" style={{ marginBottom: 10 }}>{label}<input type="number" inputMode="decimal" step={step} value={(v as any)[k]} onChange={set(k)} /></label>
  );
  return (
    <div className="card" style={{ padding: 22 }}>
      <div className="grid g2" style={{ alignItems: "start", gap: 26 }}>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 12, rowGap: 0 }}>
          {field("petrol", "Petrol (₦ per litre)", 10)}
          {field("power", "Electricity (₦ per kWh)", 0.5)}
          {field("km", "Distance per month (km)", 50)}
          {field("kmPerL", "Petrol car (km per litre)", 0.5)}
          {field("kwh", "Electric car (kWh per 100 km)", 0.5)}
          <label className="f" style={{ marginBottom: 10 }}>Years<select value={v.years} onChange={set("years")}>{[1, 3, 5, 7, 10].map((y) => <option key={y}>{y}</option>)}</select></label>
          {field("svcPetrol", "Petrol car servicing / year (₦)", 10000)}
          {field("svcEv", "Electric car servicing / year (₦)", 10000)}
          {field("priceEv", "Electric car price (₦, optional)", 100000)}
          {field("pricePetrol", "Petrol car price (₦, optional)", 100000)}
        </div>
        <div>
          <div className="small muted" style={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>{r.saving >= 0 ? `You could save over ${v.years} year${Number(v.years) > 1 ? "s" : ""}` : "Electric would cost more with these figures"}</div>
          <div className="calc-total" style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-.03em", color: r.saving >= 0 ? "var(--accent-ink)" : "var(--danger)" }}>{naira(Math.abs(r.total))}</div>
          <table className="t" style={{ marginTop: 6 }}>
            <tbody>
              <tr><td>Petrol car, per year</td><td style={{ textAlign: "right" }}><b>{naira(r.petrolYear)}</b></td></tr>
              <tr><td>Electric car, per year</td><td style={{ textAlign: "right" }}><b>{naira(r.evYear)}</b></td></tr>
              <tr><td>Saving per year</td><td style={{ textAlign: "right" }}><b>{naira(r.saving)}</b></td></tr>
              {r.payback && <tr><td>Extra cost paid back in</td><td style={{ textAlign: "right" }}><b>{r.payback}</b></td></tr>}
            </tbody>
          </table>
          <p className="small" style={{ fontWeight: 600, margin: "14px 0 4px" }}>If petrol prices change</p>
          <table className="t small">
            <tbody>{r.scen.map((s) => <tr key={s.price}><td>Petrol at {naira(s.price)}/L</td><td style={{ textAlign: "right" }}>{naira(s.year)} saved per year</td></tr>)}</tbody>
          </table>
          <p className="small muted" style={{ marginTop: 10 }}>An estimate from the figures above, not a quote. Ask us for the real consumption of the model you like.</p>
        </div>
      </div>
    </div>
  );
}
