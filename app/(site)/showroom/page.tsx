import CarCard from "@/components/CarCard";
import { getJSON } from "@/lib/server";

type V = { id: string; model: string; trim: string; powertrain: string; bodyType: string; price: number | null; colorHex: string; rangeKm: number; seats: number; powerHp: number };

export const metadata = { title: "Virtual showroom" };

export default async function Showroom() {
  const cars = await getJSON<V[]>("/public/vehicles", []);
  return (
    <section className="section">
      <div className="wrap">
        <h2>Virtual showroom</h2>
        <p className="lead">Every car we have, with photos, videos, 360° views and live video walkarounds. Prices shown where available; ask for a quote on the rest.</p>
        {!cars.length && <div className="card empty">The showroom is being updated. Please check back shortly.</div>}
        <div className="grid g3">
          {cars.map((c) => <CarCard key={c.id} c={c} />)}
        </div>
      </div>
    </section>
  );
}
