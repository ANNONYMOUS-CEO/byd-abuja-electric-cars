"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import RingAlert from "@/components/RingAlert";
import { COMPANY } from "@/lib/company";
import { ROLE_LABELS } from "@/lib/format";
import { closeSocket } from "@/lib/socket";
import { registerPush } from "@/lib/push";
import { useOps } from "@/lib/useOps";
import { BOTTOM, navFor } from "@/lib/roles";
import { useStaff } from "@/store/auth";


export default function OpsLayout({ children }: { children: React.ReactNode }) {
  const { token, user, logout, soundOn, setSound } = useStaff();
  const path = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const ops = useOps();
  useEffect(() => { if (token) registerPush((t, platform) => ops.post("/staff/device-token", { token: t, platform })); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setReady(true); }, []);
  useEffect(() => { if (ready && !token) router.replace("/ops/login"); }, [ready, token, router]);
  if (!ready || !token || !user) return <div className="spinner" />;

  const on = (href: string) => (href === "/ops" ? path === "/ops" : path.startsWith(href));
  return (
    <div className="ops">
      <aside className="ops-side">
        <div className="row" style={{ padding: "4px 8px 18px", color: "#fff" }}>
          <span className="brand-mark"><Icon name="bolt" size={16} stroke={2.4} /></span>
          <div><b style={{ fontSize: 14 }}>{COMPANY.name}</b><div className="small" style={{ color: "#7f919c" }}>Staff app</div></div>
        </div>
        <Link href="/ops/scan" className="btn block" style={{ marginBottom: 14 }}><Icon name="scan" size={18} /> Scan Owner QR</Link>
        {navFor(user.role).map((n) => (
          <Link key={n.href} href={n.href} className={`nav ${on(n.href) ? "on" : ""}`}><Icon name={n.icon} size={18} />{n.label}</Link>
        ))}
        <div style={{ marginTop: "auto", padding: 10, borderTop: "1px solid #1f2c37" }}>
          <b style={{ color: "#fff", fontSize: 14 }}>{user.name}</b>
          <div className="small" style={{ color: "#7f919c" }}>{ROLE_LABELS[user.role]}</div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm ghost" style={{ color: "#c4d0d8", borderColor: "#2a3945" }} onClick={() => setSound(!soundOn)} title="Booking ringtone">
              <Icon name={soundOn ? "volume" : "mute"} size={16} /> {soundOn ? "Ring on" : "Muted"}
            </button>
            <button className="btn sm ghost" style={{ color: "#c4d0d8", borderColor: "#2a3945" }} onClick={() => { closeSocket(); logout(); router.replace("/ops/login"); }} title="Sign out">
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="ops-main">{children}</main>
      <nav className="bnav">
        {(BOTTOM[user.role] || BOTTOM.sales).slice(0, 2).map(([h, l, i]) => <Link key={h} href={h} className={on(h) ? "on" : ""}><Icon name={i} />{l}</Link>)}
        <Link href="/ops/scan" className="scan"><Icon name="scan" />Scan</Link>
        {(BOTTOM[user.role] || BOTTOM.sales).slice(2).map(([h, l, i]) => <Link key={h} href={h} className={on(h) ? "on" : ""}><Icon name={i} />{l}</Link>)}
        {navFor(user.role).length > 3 && <Link href="/ops/more" className={on("/ops/more") ? "on" : ""}><Icon name="plus" />More</Link>}
      </nav>
      <RingAlert />
    </div>
  );
}
