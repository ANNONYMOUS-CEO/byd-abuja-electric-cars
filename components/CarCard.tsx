import Link from "next/link";
import CarArt from "./CarArt";
import Icon from "./Icon";
import { naira } from "@/lib/format";

// Real photo when the branch has uploaded one; illustration until then.
export default function CarCard({ c }: { c: any }) {
  const photo = c.images?.[0];
  return (
    <Link href={`/showroom/${c.id}`} className="car-card">
      <div className="art" style={photo ? { padding: 0 } : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt={c.model} className="car-photo" loading="lazy" /> : <CarArt body={c.bodyType} color={c.colorHex} label={c.model} />}
      </div>
      <div className="body">
        <div className="row between"><h3>{c.model}</h3><span className={`chip ${c.powertrain === "EV" ? "green" : "blue"}`}>{c.powertrain === "EV" ? "Electric" : "Plug-in hybrid"}</span></div>
        <div className="specs"><span>{c.trim}</span><span>{Number(c.rangeKm || 0).toLocaleString()} km</span><span>{c.seats} seats</span>{c.videos?.length ? <span><Icon name="sparkle" size={12} /> Video</span> : null}</div>
        <div className="row between" style={{ marginTop: 10 }}><b>{naira(c.price)}</b>{c.status === "reserved" && <span className="chip amber">Reserved</span>}</div>
      </div>
    </Link>
  );
}
