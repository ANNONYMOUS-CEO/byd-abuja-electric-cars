"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BookSheet, { Service } from "@/components/BookSheet";
import CarArt from "@/components/CarArt";
import ContactOwner from "@/components/ContactOwner";
import Icon from "@/components/Icon";
import OwnerVerify from "@/components/OwnerVerify";
import { API_URL, api, authed, errMsg } from "@/lib/api";
import { COMPANY } from "@/lib/company";
import { STATUS_LABELS, ago, day, firstName, when } from "@/lib/format";
import { getSocket } from "@/lib/socket";
import { getOwnerToken, setOwnerToken } from "@/store/auth";

export default function OwnerPage({ params }: { params: { ownerId: string } }) {
  const router = useRouter();
  const routeId = decodeURIComponent(params.ownerId).toUpperCase();
  const [pub, setPub] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<any>(null);
  const [sheet, setSheet] = useState<"" | "verify" | "contact" | "id">("");
  const [service, setService] = useState<Service | null>(null);
  const [toast, setToast] = useState("");

  const load = useCallback(async (t: string) => {
    try {
      const r = await authed(t).get("/owner/me");
      setMe(r.data);
    } catch (e: any) {
      if (e?.response?.status === 401 || e?.response?.status === 403) { setOwnerToken([routeId], null); setToken(null); setMe(null); }
    }
  }, [routeId]);

  useEffect(() => {
    api.get(`/public/o/${routeId}`).then((r) => {
      if (r.data.redirectFrom) router.replace(`/o/${r.data.ownerId}`);
      setPub(r.data);
      const t = getOwnerToken(r.data.ownerId) || getOwnerToken(routeId);
      if (t) { setToken(t); load(t); }
    }).catch(() => setNotFound(true));
  }, [routeId, router, load]);

  useEffect(() => {
    if (!token) return;
    const s = getSocket(token);
    const refresh = () => load(token);
    const onMsg = (p: any) => { setToast(p.text); refresh(); };
    s.on("booking:updated", refresh);
    s.on("notification", refresh);
    s.on("owner:message", onMsg);
    return () => { s.off("booking:updated", refresh); s.off("notification", refresh); s.off("owner:message", onMsg); };
  }, [token, load]);

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(""), 6000); return () => clearTimeout(t); } }, [toast]);

  if (notFound) return (
    <div className="owner-shell"><div className="owner-top" style={{ paddingBottom: 30 }}><b>{COMPANY.name}</b>
      <h2 style={{ marginTop: 20 }}>This code is not active</h2><p style={{ color: "#a9b8c1" }}>Please check the Owner ID or contact the branch.</p></div>
      <div style={{ padding: 20 }}><Link className="btn" href="/">Go to website</Link></div></div>
  );
  if (!pub) return <div className="spinner" />;

  // ---------- Stranger / not yet verified ----------
  if (!me) return (
    <div className="owner-shell">
      <div className="owner-top" style={{ paddingBottom: 36 }}>
        <div className="row"><span className="brand-mark"><Icon name="bolt" size={16} stroke={2.4} /></span><b>{COMPANY.name}</b></div>
        <h1 style={{ fontSize: 28, marginTop: 28 }}>This vehicle is cared for by {COMPANY.name}</h1>
        <p style={{ color: "#a9b8c1", marginTop: 8 }}>Owner ID <b style={{ color: "#fff", fontFamily: "ui-monospace, monospace" }}>{pub.ownerId}</b></p>
      </div>
      <div style={{ padding: 18 }} className="grid">
        <button className="btn block" style={{ padding: 16 }} onClick={() => setSheet("verify")}><Icon name="shield" /> I&apos;m the owner: open my account</button>
        <button className="btn ghost block" style={{ padding: 14 }} onClick={() => setSheet("contact")}><Icon name="message" /> Contact the owner privately</button>
        <div className="card small muted"><Icon name="shield" size={16} /> No personal details are shown to people who scan this code. Owners confirm with a one-time code.</div>
        <Link href="/" className="btn ghost block sm">Visit {COMPANY.name}</Link>
      </div>
      {sheet === "verify" && <OwnerVerify ownerId={pub.ownerId} onClose={() => setSheet("")} onDone={(t) => { setSheet(""); setToken(t); load(t); }} />}
      {sheet === "contact" && <ContactOwner ownerId={pub.ownerId} onClose={() => setSheet("")} />}
    </div>
  );

  // ---------- Owner account ----------
  const o = me.owner;
  const pkg = me.package;
  const tier = pkg?.tier || "silver";
  const v = o.vehicles?.[0];
  const open = me.bookings.filter((b: any) => !["collected", "cancelled"].includes(b.status));
  const past = me.bookings.filter((b: any) => ["collected", "cancelled"].includes(b.status));
  const first = firstName(o.name);

  return (
    <div className="owner-shell">
      <div className="owner-top">
        <div className="row between">
          <div className="row"><span className="brand-mark"><Icon name="bolt" size={16} stroke={2.4} /></span><b>{COMPANY.name}</b></div>
          <button className="btn sm" style={{ background: "transparent", borderColor: "#2f3e48" }} onClick={() => { setOwnerToken([o.ownerId, routeId], null); setMe(null); setToken(null); }}>Sign out</button>
        </div>
        <h1 style={{ fontSize: 26, marginTop: 22 }}>Hello, {first}</h1>
        <p style={{ color: "#a9b8c1" }}>{me.nextService ? `Next maintenance: ${me.nextService}` : "Welcome to your owner account"}</p>
      </div>

      <div className={`owner-card ${tier}`}>
        <div className="row between" style={{ alignItems: "flex-start" }}>
          <div>
            <div className="small" style={{ opacity: .75 }}>{tier === "black" ? "BLACK OWNER CARD" : tier === "gold" ? "GOLD OWNER CARD" : "OWNER CARD"}</div>
            <div className="oid" style={{ marginTop: 8 }}>{o.ownerId}</div>
            <div className="small" style={{ marginTop: 8, opacity: .85 }}>{v ? `${v.model} · ${v.plate}` : ""}</div>
            <div className="small" style={{ opacity: .7 }}>Member since {day(o.memberSince)}</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${API_URL}/api/public/o/${o.ownerId}/qr.png`} alt="My Owner QR" width={86} height={86} style={{ background: "#fff", borderRadius: 10, padding: 4 }} />
        </div>
        <div className="row" style={{ marginTop: 14, gap: 8 }}>
          <a className="btn sm light" href={`${API_URL}/api/public/o/${o.ownerId}/qr.png`} download={`owner-qr-${o.ownerId}.png`}>Save my QR</a>
          {!o.ownerIdChanged && <button className="btn sm light" onClick={() => setSheet("id")}>Personalise ID</button>}
        </div>
      </div>

      <div style={{ padding: "20px 16px" }}>
        {open.length > 0 && (
          <div className="card" style={{ marginBottom: 16, borderColor: "#bfe9da" }}>
            <b>Active booking{open.length > 1 ? "s" : ""}</b>
            {open.map((b: any) => (
              <Link key={b.id} href={`/o/${o.ownerId}/booking/${b.id}`} className="row between" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <span><b>{b.serviceLabel}</b><br /><span className="small muted">{b.ref} · {when(b.scheduledAt)}</span></span>
                <span className={`chip ${b.status === "booked" ? "amber" : "green"}`}>{STATUS_LABELS[b.status]}</span>
              </Link>
            ))}
          </div>
        )}

        <h3 style={{ margin: "4px 0 12px" }}>What do you need?</h3>
        <div className="svc-grid">
          {me.services.map((s: any) => (
            <button key={s.key} className={`svc ${s.key === "roadside" ? "sos" : ""}`} onClick={() => setService(s)}>
              <div className="ic"><Icon name={s.icon} /></div>
              <b>{s.label}</b>
              {s.covered ? <small className="cov">Covered · {s.left} left</small> : <small>{s.key === "repair" ? "Quote first" : `₦${(s.price / 1000).toFixed(0)}k`}</small>}
            </button>
          ))}
        </div>

        {pkg && (
          <div className="card" style={{ marginTop: 18 }}>
            <div className="row between"><b>{pkg.planName}</b><span className="small muted">until {day(pkg.endDate)}</span></div>
            <div className="grid" style={{ gap: 10, marginTop: 12 }}>
              {pkg.benefits.map((b: any) => (
                <div key={b.key}>
                  <div className="row between small"><span>{b.label}</span><b>{b.total - b.used} of {b.total} left</b></div>
                  <div className="bar-meter"><i style={{ width: `${((b.total - b.used) / b.total) * 100}%` }} /></div>
                </div>
              ))}
            </div>
            {pkg.discounts && <p className="small muted" style={{ marginTop: 10 }}>Plus {pkg.discounts.labour}% off labour and {pkg.discounts.parts}% off parts.</p>}
          </div>
        )}

        {me.advisor && (
          <div className="card row between" style={{ marginTop: 16 }}>
            <span><span className="small muted">Your advisor</span><br /><b>{me.advisor.name}</b></span>
            <span className="row">
              <a className="btn sm ghost" href={`tel:${me.advisor.phone}`} aria-label="Call advisor"><Icon name="phone" size={16} /></a>
              <a className="btn sm" href={`https://wa.me/${(me.advisor.phone || "").replace(/\D/g, "")}`}><Icon name="whatsapp" size={16} /> Chat</a>
            </span>
          </div>
        )}

        {me.notifications?.length > 0 && (
          <div className="card" style={{ marginTop: 16 }}>
            <b>Messages</b>
            {me.notifications.slice(0, 5).map((n: any) => (
              <div key={n.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <div className="row between small"><b>{n.title}</b><span className="muted">{ago(n.createdAt)}</span></div>
                <div className="small muted">{n.body}</div>
              </div>
            ))}
          </div>
        )}

        {past.length > 0 && (
          <div className="card" style={{ marginTop: 16 }}>
            <b>Service history</b>
            {past.map((b: any) => (
              <Link key={b.id} href={`/o/${o.ownerId}/booking/${b.id}`} className="row between small" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <span>{b.serviceLabel}<br /><span className="muted">{day(b.createdAt)} · {b.document.number}</span></span>
                <span className="muted">{b.rating ? "★".repeat(b.rating.stars) : STATUS_LABELS[b.status]}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="card small" style={{ marginTop: 16 }}>
          <b>{me.company.name}</b><br />{me.company.address}<br />
          <a href={me.company.mapsUrl} style={{ color: "var(--accent-ink)" }}>Open in Google Maps</a> · <a href={`tel:${me.company.phone}`} style={{ color: "var(--accent-ink)" }}>{me.company.phone}</a>
        </div>
      </div>

      {service && token && (
        <BookSheet token={token} service={service} vehicles={o.vehicles} onClose={() => setService(null)}
          onBooked={(b) => { setService(null); router.push(`/o/${o.ownerId}/booking/${b.id}?new=1`); }} />
      )}
      {sheet === "id" && token && <ChangeId token={token} current={o.ownerId} onClose={() => setSheet("")}
        onDone={(id) => { setOwnerToken([id], token); setSheet(""); router.replace(`/o/${id}`); }} />}
      {toast && <div className="toast"><b>Message about your car</b><br />{toast}</div>}
    </div>
  );
}

function ChangeId({ token, current, onClose, onDone }: { token: string; current: string; onClose: () => void; onDone: (id: string) => void }) {
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  const save = async () => {
    try { const r = await authed(token).post("/owner/owner-id", { newId: v }); onDone(r.data.ownerId); }
    catch (e) { setErr(errMsg(e)); }
  };
  return (
    <div className="sheet" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 20 }}>Personalise your Owner ID</h3>
        <p className="muted small" style={{ margin: "6px 0 12px" }}>Choose something easy to remember, like TOBI-SEAL. You can do this once. Your current QR ({current}) will keep working.</p>
        <input className="input" value={v} maxLength={15} onChange={(e) => setV(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))} placeholder="YOUR-NEW-ID" style={{ fontFamily: "ui-monospace, monospace", fontSize: 18 }} />
        {err && <p className="err">{err}</p>}
        <button className="btn block" style={{ marginTop: 14 }} disabled={v.length < 5} onClick={save}>Save my new ID</button>
      </div>
    </div>
  );
}
