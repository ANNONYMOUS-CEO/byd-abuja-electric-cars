import Link from "next/link";
import CarArt from "@/components/CarArt";
import { getJSON } from "@/lib/server";
import { naira } from "@/lib/format";

type V = { id: string; model: string; trim: string; powertrain: string; bodyType: string; price: number | null; colorHex: string; rangeKm: number; seats: number; powerHp: number };

export const metadata = { title: "Virtual showroom" };

export default async function Showroom() {
  const cars = await getJSON<V[]>("/public/vehicles", []);
  return (
    <section className="section">
      <div className="wrap">
        <h2>Virtual showroom</h2>
        <p className="lead">Every car we have, with 360° views, interior tours and live video walkarounds. Prices shown where available; ask for a quote on the rest.</p>
        {!cars.length && <div className="card empty">The showroom is being updated. Please check back shortly.</div>}
        <div className="grid g3">
          {cars.map((c) => (
            <Link key={c.id} href={`/showroom/${c.id}`} className="car-card">
              <div className="art"><CarArt body={c.bodyType} color={c.colorHex} label={c.model} /></div>
              <div className="body">
                <div className="row between"><h3>{c.model}</h3><span className={`chip ${c.powertrain === "EV" ? "green" : "blue"}`}>{c.powertrain === "EV" ? "Electric" : "Plug-in hybrid"}</span></div>
                <div className="specs"><span>{c.trim}</span><span>{c.rangeKm.toLocaleString()} km</span><span>{c.powerHp} hp</span><span>{c.seats} seats</span></div>
                <p style={{ marginTop: 10, fontWeight: 700 }}>{naira(c.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
