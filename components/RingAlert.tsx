"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { errMsg } from "@/lib/api";
import { when } from "@/lib/format";
import { startRing, stopRing } from "@/lib/ring";
import { getSocket } from "@/lib/socket";
import { useOps } from "@/lib/useOps";
import { useStaff } from "@/store/auth";
import Icon from "./Icon";

// The "phone rings" moment: full-screen alert with a ringtone when a customer books.
export default function RingAlert() {
  const token = useStaff((s) => s.token);
  const user = useStaff((s) => s.user);
  const soundOn = useStaff((s) => s.soundOn);
  const ops = useOps();
  const router = useRouter();
  const [queue, setQueue] = useState<any[]>([]);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const [err, setErr] = useState("");
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const canAccept = user && ["md", "manager", "service"].includes(user.role);

  useEffect(() => {
    if (!token) return;
    const s = getSocket(token);
    const onNew = (p: any) => {
      setQueue((q) => (q.some((x) => x.booking.id === p.booking.id) ? q : [...q, p]));
      if (soundRef.current) startRing();
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try { new Notification(p.title, { body: p.body, tag: p.booking.id, requireInteraction: true }); } catch {}
      }
    };
    const onUpdate = (p: any) => {
      if (p.booking.status !== "booked") setQueue((q) => q.filter((x) => x.booking.id !== p.booking.id));
    };
    const onLead = (p: any) => setToast({ title: p.title, body: p.body });
    const onEsc = (p: any) => setToast({ title: "Booking waiting too long", body: `${p.booking.customerName} · ${p.booking.serviceLabel}` });
    const onNote = (p: any) => { if (p.kind !== "booking") setToast({ title: p.title, body: p.body }); };
    s.on("booking:new", onNew); s.on("booking:updated", onUpdate); s.on("lead:new", onLead);
    s.on("booking:escalated", onEsc); s.on("notification", onNote);
    if (typeof Notification !== "undefined" && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    return () => { s.off("booking:new", onNew); s.off("booking:updated", onUpdate); s.off("lead:new", onLead); s.off("booking:escalated", onEsc); s.off("notification", onNote); };
  }, [token]);

  useEffect(() => { if (!queue.length) stopRing(); }, [queue.length]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); } }, [toast]);

  const current = queue[0];
  const dismiss = () => setQueue((q) => q.slice(1));
  const accept = async () => {
    try {
      await ops.post(`/bookings/${current.booking.id}/status`, { status: "accepted" });
      dismiss();
      router.push(`/ops/bookings?open=${current.booking.id}`);
    } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <>
      {current && (
        <div className="ring-overlay" role="alertdialog" aria-label="New booking">
          <div className="ring-box">
            <div className="ring-icon"><Icon name="phone" size={38} /></div>
            <div className="small muted">NEW BOOKING{queue.length > 1 ? ` · ${queue.length} waiting` : ""}</div>
            <h2 style={{ fontSize: 24, margin: "6px 0" }}>{current.booking.serviceLabel}</h2>
            <p><b>{current.booking.customerName}</b></p>
            <p className="muted small">{current.booking.vehicle?.model} · {current.booking.vehicle?.plate} · {current.booking.ownerId}</p>
            <p className="small" style={{ marginTop: 8 }}>
              {current.booking.mode === "come_to_me" ? <span className="chip red">Customer needs help where they are</span>
                : current.booking.mode === "now" ? <span className="chip amber">Coming now</span>
                : <span className="chip">{when(current.booking.scheduledAt)}</span>}
              {" "}{current.booking.coverage?.covered ? <span className="chip green">Package</span> : null}
            </p>
            {current.booking.notes && <p className="small muted" style={{ marginTop: 8 }}>&ldquo;{current.booking.notes}&rdquo;</p>}
            {err && <p className="err">{err}</p>}
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 20 }}>
              <button className="btn ghost" onClick={() => { stopRing(); dismiss(); }}>Later</button>
              {canAccept ? <button className="btn" onClick={accept}><Icon name="check" size={18} /> Accept</button>
                : <button className="btn" onClick={() => { dismiss(); router.push("/ops/bookings"); }}>View</button>}
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast"><b>{toast.title}</b><br /><span style={{ opacity: .8 }}>{toast.body}</span></div>}
    </>
  );
}
