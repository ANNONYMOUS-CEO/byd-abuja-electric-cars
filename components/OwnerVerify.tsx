"use client";
import { useEffect, useRef, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { setOwnerToken } from "@/store/auth";
import TestNotice from "./TestNotice";

// Quick check: a 4-digit code by SMS/WhatsApp. After this, the phone is remembered for 90 days.
export default function OwnerVerify({ ownerId, onDone, onClose }: { ownerId: string; onDone: (token: string) => void; onClose: () => void }) {
  const [sent, setSent] = useState<{ sentTo: string; demoCode?: string } | null>(null);
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const request = async () => {
    setErr(""); setBusy(true);
    try {
      const r = await api.post("/auth/owner/request-code", { ownerId });
      setSent(r.data);
      setTimeout(() => refs.current[0]?.focus(), 50);
    } catch (e) { setErr(errMsg(e)); }
    setBusy(false);
  };
  useEffect(() => { request(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verify = async (code: string) => {
    setBusy(true); setErr("");
    try {
      const r = await api.post("/auth/owner/verify", { ownerId, code });
      setOwnerToken([ownerId, r.data.ownerId], r.data.token);
      onDone(r.data.token);
    } catch (e) {
      setErr(errMsg(e)); setDigits(["", "", "", ""]); refs.current[0]?.focus();
    }
    setBusy(false);
  };

  const set = (i: number, v: string) => {
    const d = v.replace(/\D/g, "");
    if (d.length > 1) { // pasted code
      const arr = d.slice(0, 4).split("");
      setDigits([...arr, "", "", "", ""].slice(0, 4));
      if (arr.length === 4) verify(arr.join(""));
      return;
    }
    const next = [...digits]; next[i] = d; setDigits(next);
    if (d && i < 3) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) verify(next.join(""));
  };

  return (
    <div className="sheet" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontSize: 20 }}>Confirm it&apos;s you</h3>
        <p className="muted small" style={{ margin: "6px 0 18px" }}>
          {sent ? <>We sent a 4-digit code to <b>{sent.sentTo}</b> by SMS and WhatsApp. This phone will be remembered next time.</> : "Sending your code..."}
          <TestNotice />
        </p>
        <div className="codebox">
          {digits.map((d, i) => (
            <input key={i} ref={(el) => { refs.current[i] = el; }} value={d} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={4} aria-label={`Digit ${i + 1}`} onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus(); }} />
          ))}
        </div>
        {sent?.demoCode && <p className="small" style={{ textAlign: "center", marginTop: 12, color: "var(--warn)" }}>Demo mode: your code is <b>{sent.demoCode}</b></p>}
        {err && <p className="err" style={{ textAlign: "center" }}>{err}</p>}
        <div className="row between" style={{ marginTop: 20 }}>
          <button className="btn ghost sm" onClick={onClose}>Cancel</button>
          <button className="btn ghost sm" onClick={request} disabled={busy}>Send a new code</button>
        </div>
      </div>
    </div>
  );
}
