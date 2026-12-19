"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { ROLE_LABELS } from "@/lib/format";
import { closeSocket } from "@/lib/socket";
import { useStaff } from "@/store/auth";
import { navFor } from "@/lib/roles";

export default function More() {
  const { user, logout, soundOn, setSound } = useStaff();
  const items = navFor(user?.role || "sales").filter((n) => n.href !== "/ops").map((n) => [n.href, n.label, n.icon]);
  return (
    <>
      <div className="ops-top"><h1>More</h1></div>
      <div className="card" style={{ marginBottom: 14 }}><b>{user?.name}</b><div className="small muted">{ROLE_LABELS[user?.role || ""]}</div></div>
      <div className="grid">
        {items.map(([h, l, i]) => <Link key={h} href={h} className="card row"><Icon name={i} /> {l}</Link>)}
        <button className="card row" onClick={() => setSound(!soundOn)}><Icon name={soundOn ? "volume" : "mute"} /> Booking ringtone: {soundOn ? "On" : "Off"}</button>
        <button className="card row" onClick={() => { closeSocket(); logout(); }}><Icon name="logout" /> Sign out</button>
      </div>
    </>
  );
}
