"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { naira } from "@/lib/format";

const QS = [
  { q: "How far do you drive in a typical day?", a: [["Under 50 km", 40], ["50 to 120 km", 90], ["Over 120 km", 160]] },
  { q: "Where would the car sleep at night?", a: [["Home with steady power", "home"], ["Home, but power goes off a lot", "unsteady"], ["No parking with power", "none"]] },
  { q: "Do you travel out of Abuja often?", a: [["Rarely", "rare"], ["Once or twice a month", "monthly"], ["Every week", "weekly"]] },
  { q: "What matters most to you?", a: [["Lowest running cost", "cost"], ["Comfort and quiet", "comfort"], ["Space for family", "space"], ["Power and performance", "power"]] },
] as const;

// "Should I switch?" in 4 taps: recommends fully electric or plug-in hybrid, with the saving.
export default function SwitchQuiz() {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<any[]>([]);
  const pick = (v: any) => { const a = [...ans]; a[step] = v; setAns(a); setStep(step + 1); };
  if (step < QS.length) {
    const q = QS[step];
    return (
      <div className="card" style={{ padding: 22 }}>
        <div className="small muted">Question {step + 1} of {QS.length}</div>
        <div className="steps" style={{ margin: "8px 0 14px" }}>{QS.map((_, i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
        <h3 key={step} className="slide-in" style={{ marginBottom: 14 }}>{q.q}</h3>
        <div key={"o" + step} className="slide-in">{q.a.map(([label, v]) => <button key={label} className="quiz-opt" onClick={() => pick(v)}>{label}</button>)}</div>
        {step > 0 && <button className="btn ghost sm" onClick={() => setStep(step - 1)}>Back</button>}
      </div>
    );
  }
  const [km, power, travel, want] = ans;
  const hybrid = power === "none" || travel === "weekly" || (power === "unsteady" && km >= 90);
  const pick2 = hybrid ? (want === "space" ? "BYD Ti7 DM-p" : want === "power" ? "BYD Leopard 5" : "BYD Song Plus DM-i")
    : (want === "power" ? "BYD Seal" : want === "space" ? "BYD Sealion 7" : km < 50 ? "BYD Dolphin" : "BYD Atto 3");
  const kmYear = km * 26 * 12 / 1.1;
  const petrol = (kmYear / 10) * 1200;
  const ev = hybrid ? petrol * 0.45 : (kmYear * 0.16) * 209.5;
  const save = Math.max(0, petrol - ev);
  return (
    <div className="card slide-in" style={{ padding: 22, borderColor: "#bfe9da" }}>
      <span className="chip green"><Icon name="check" size={14} /> Yes, switching makes sense for you</span>
      <h3 style={{ margin: "12px 0 6px", fontSize: 22 }}>{hybrid ? "A plug-in hybrid" : "A fully electric car"}: try the {pick2}</h3>
      <p className="muted">{hybrid
        ? "You drive on electricity for daily trips and petrol takes over for long journeys or when charging isn't possible. No range worries."
        : "Your daily driving fits easily in one charge, and charging at home or our branch keeps running costs very low."}</p>
      <div className="kpi" style={{ margin: "14px 0", background: "var(--accent-soft)", borderColor: "#bfe9da" }}><span>Estimated fuel saving</span><b style={{ color: "var(--accent-ink)" }}>{naira(save)} a year</b></div>
      <div className="row wrap-row">
        <Link className="btn" href={`/contact?type=test_drive&model=${encodeURIComponent(pick2)}`}>Test drive the {pick2}</Link>
        <button className="btn ghost" onClick={() => { setAns([]); setStep(0); }}>Start again</button>
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>Estimate using petrol at ₦1,200/L and electricity at ₦209.50/kWh.</p>
    </div>
  );
}
