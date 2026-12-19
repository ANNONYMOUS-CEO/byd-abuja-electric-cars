"use client";
import { useState } from "react";
import LeadForm from "./LeadForm";

const TABS = [
  ["test_drive", "Test drive", "Pick a date and we'll have the car ready.", "Request test drive"],
  ["quote", "Get the price", "We'll send you the price and payment options.", "Send me the price"],
  ["video_walkaround", "Video walkaround", "An advisor shows you the car over WhatsApp video.", "Book walkaround"],
] as const;

// One form, three intents: the visitor picks what they want and sees only that.
export default function CarIntent({ model, vehicleId }: { model: string; vehicleId: string }) {
  const [tab, setTab] = useState(0);
  const [type, title, hint, cta] = TABS[tab];
  return (
    <>
      <h3 style={{ marginBottom: 12 }}>Interested in the {model}?</h3>
      <div className="tabs">{TABS.map((t, i) => <button key={t[0]} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t[1]}</button>)}</div>
      <p className="muted small" style={{ marginBottom: 12 }}>{hint}</p>
      <LeadForm key={type} type={type} model={model} vehicleId={vehicleId} cta={cta} showDate={type !== "quote"} />
      <span hidden>{title}</span>
    </>
  );
}
