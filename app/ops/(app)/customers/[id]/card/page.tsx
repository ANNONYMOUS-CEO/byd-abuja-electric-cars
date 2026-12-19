"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { API_URL } from "@/lib/api";
import { COMPANY } from "@/lib/company";
import { useOps } from "@/lib/useOps";

// Print-ready windscreen sticker and bank-card-size Owner Card (CR80: 85.6 x 54 mm).
export default function PrintCard({ params }: { params: { id: string } }) {
  const ops = useOps();
  const [c, setC] = useState<any>(null);
  useEffect(() => { ops.get(`/customers/${params.id}`).then((r) => setC(r.data)); }, [params.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!c) return <div className="spinner" />;
  const tier = c.package?.tier || "silver";
  const qr = `${API_URL}/api/customers/${c.id}/qr.png?v=${c.ownerId}`;
  const v = c.vehicles?.[0];
  return (
    <>
      <div className="ops-top no-print">
        <div><Link href={`/ops/customers/${c.id}`} className="small muted row"><Icon name="back" size={16} /> {c.name}</Link><h1 style={{ marginTop: 6 }}>Sticker and Owner Card</h1></div>
        <button className="btn" onClick={() => window.print()}><Icon name="printer" size={18} /> Print / save PDF</button>
      </div>
      <p className="muted small no-print" style={{ marginBottom: 16 }}>Print on sticker paper for the windscreen (inside, bottom corner) and on PVC card stock for the Owner Card. The card colour follows the customer&apos;s package.</p>
      <div className="print-area">
        <div className="sticker">
          <div className="row" style={{ justifyContent: "center", gap: 6, fontWeight: 800 }}><Icon name="bolt" size={16} /> {COMPANY.name}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR" style={{ width: "48mm", margin: "3mm auto" }} />
          <div style={{ fontWeight: 800, fontSize: 15 }}>Scan for service</div>
          <div className="small" style={{ fontFamily: "ui-monospace, monospace" }}>{c.ownerId}</div>
        </div>

        <div className={`id-card ${tier}`}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div className="row" style={{ gap: 5, fontWeight: 800, fontSize: 11 }}><Icon name="bolt" size={12} /> {COMPANY.name.toUpperCase()}</div>
            <div>
              <div style={{ fontSize: 8, opacity: .75, letterSpacing: ".12em" }}>{tier === "black" ? "BLACK" : tier === "gold" ? "GOLD" : "SILVER"} OWNER CARD</div>
              <div style={{ font: "800 15px ui-monospace, monospace", letterSpacing: ".08em", margin: "1.5mm 0" }}>{c.ownerId}</div>
              <div style={{ fontSize: 10, fontWeight: 700 }}>{c.name.toUpperCase()}</div>
              <div style={{ fontSize: 9, opacity: .8 }}>{v ? `${v.model} · ${v.plate}` : ""}</div>
            </div>
          </div>
          <div className="qrw">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="QR" style={{ width: "26mm" }} />
          </div>
        </div>

        <div className="id-card" style={{ background: "#fff", border: "1px solid #ccc", color: "#111", flexDirection: "column", justifyContent: "center", fontSize: 10 }}>
          <b style={{ fontSize: 12 }}>Need service? Scan the front.</b>
          <p>Tap a service, get your voucher or invoice, and track your car live.</p>
          <p style={{ marginTop: 6 }}>{COMPANY.address}<br />{COMPANY.phone}</p>
          <p style={{ marginTop: 6, opacity: .7 }}>If found, please return to {COMPANY.name}.</p>
        </div>
      </div>
    </>
  );
}
