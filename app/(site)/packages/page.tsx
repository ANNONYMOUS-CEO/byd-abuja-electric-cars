import Link from "next/link";
import { getJSON } from "@/lib/server";
import { naira } from "@/lib/format";

type Plan = { id: string; name: string; tier: string; price: number; durationMonths: number; vehicleClass: string;
  benefits: { key: string; qty: number }[]; discounts: Record<string, number> };

const LABEL: Record<string, string> = { maintenance: "Maintenance visits", fluids: "Fluid replacements", car_wash: "Car washes",
  roadside: "Roadside assistance", inspection: "Electric-system checks", ac_service: "AC services", charging: "Charging sessions" };
const CLASS: Record<string, string> = { ev: "Pure electric", standard_hybrid: "Plug-in hybrid", premium_hybrid: "Premium hybrid" };

export const metadata = { title: "After-sales packages" };

export default async function Packages() {
  const plans = await getJSON<Plan[]>("/public/packages", []);
  return (
    <section className="section">
      <div className="wrap">
        <h2>After-sales packages</h2>
        <p className="lead">Prepay your care and save. Your package lives on your Owner QR: scan any time to see what&apos;s left and book in seconds. Your Owner Card colour matches your package.</p>
        <div className="grid g2" style={{ maxWidth: 980 }}>
          {plans.map((p) => (
            <div key={p.id} className={`plan ${p.tier}`}>
              <div className="row between">
                <b>{p.name}</b>
                <span className={`chip ${p.tier === "black" ? "dark" : "amber"}`}>{p.tier === "black" ? "Black card" : "Gold card"}</span>
              </div>
              <div className="price">{naira(p.price)}</div>
              <div className="small" style={{ opacity: .75 }}>{CLASS[p.vehicleClass]} · {p.durationMonths / 12} year{p.durationMonths > 12 ? "s" : ""}</div>
              <ul>
                {p.benefits.map((b) => <li key={b.key}><span>{LABEL[b.key]}</span><b>{b.qty}</b></li>)}
                {p.discounts?.labour && <li><span>Labour discount</span><b>{p.discounts.labour}%</b></li>}
                {p.discounts?.parts && <li><span>Parts discount</span><b>{p.discounts.parts}%</b></li>}
                {p.discounts?.nextCar && <li><span>Discount on your next car</span><b>{p.discounts.nextCar}%</b></li>}
                <li><span>24-hour support</span><b>Included</b></li>
              </ul>
              <Link className={`btn ${p.tier === "black" ? "light" : "dark"}`} style={{ marginTop: 16 }} href={`/contact?type=package&model=${encodeURIComponent(p.name)}`}>Get this package</Link>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 16 }}>Terms apply. Benefits are tracked live on your Owner QR page.</p>
      </div>
    </section>
  );
}
