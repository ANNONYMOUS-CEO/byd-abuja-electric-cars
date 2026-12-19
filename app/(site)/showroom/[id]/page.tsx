import Link from "next/link";
import { notFound } from "next/navigation";
import CarIntent from "@/components/CarIntent";
import Panorama from "@/components/Panorama";
import Spin360 from "@/components/Spin360";
import Icon from "@/components/Icon";
import { getJSON } from "@/lib/server";
import { naira } from "@/lib/format";

type V = { id: string; model: string; trim: string; powertrain: string; bodyType: string; price: number | null; colorHex: string; color: string;
  rangeKm: number; seats: number; powerHp: number; description: string; spin: string[]; panorama: string; year: number };

export default async function Car({ params }: { params: { id: string } }) {
  const c = await getJSON<V | null>(`/public/vehicles/${params.id}`, null);
  if (!c) notFound();
  const savings = c.powertrain === "EV" ? 1245000 : 820000;
  return (
    <section className="section" style={{ paddingTop: 34 }}>
      <div className="wrap">
        <Link href="/showroom" className="small muted row"><Icon name="back" size={16} /> Back to showroom</Link>
        <div className="grid g2" style={{ marginTop: 16, alignItems: "start" }}>
          <div>
            <Spin360 frames={c.spin} body={c.bodyType} color={c.colorHex} model={c.model} />
            {c.panorama && <div style={{ marginTop: 14 }}><Panorama src={c.panorama} /></div>}
          </div>
          <div>
            <span className={`chip ${c.powertrain === "EV" ? "green" : "blue"}`}>{c.powertrain === "EV" ? "Fully electric" : "Plug-in hybrid"}</span>
            <h1 style={{ fontSize: 38, margin: "10px 0 4px" }}>{c.model}</h1>
            <p className="muted">{c.trim} · {c.year} · {c.color}</p>
            <p style={{ fontSize: 26, fontWeight: 800, margin: "14px 0" }}>{naira(c.price)}</p>
            <p>{c.description}</p>
            <div className="grid" style={{ margin: "18px 0", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <div className="kpi"><span>Range</span><b>{c.rangeKm.toLocaleString()} km</b></div>
              <div className="kpi"><span>Power</span><b>{c.powerHp} hp</b></div>
              <div className="kpi"><span>Seats</span><b>{c.seats}</b></div>
            </div>
            <div className="card" style={{ background: "var(--accent-soft)", borderColor: "#bfe9da" }}>
              <b>Estimated fuel saving: {naira(savings)} a year</b>
              <p className="small muted">Compared with a petrol SUV at ₦1,200/litre and 1,200 km a month. Your figures may differ.</p>
            </div>
          </div>
        </div>
        <div className="card" style={{ marginTop: 34, maxWidth: 720 }}>
          <CarIntent model={c.model} vehicleId={c.id} />
        </div>
      </div>
    </section>
  );
}
