"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { api, errMsg } from "@/lib/api";
import { COMPANY } from "@/lib/company";
import { unlockAudio } from "@/lib/ring";
import { useStaff } from "@/store/auth";

// Staff sign-in. This address is not linked from the public website.
export default function StaffLogin() {
  const router = useRouter();
  const setAuth = useStaff((s) => s.set);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    unlockAudio(); // lets the booking ringtone play later
    setBusy(true); setErr("");
    try {
      const r = await api.post("/auth/staff/login", { email: email.trim(), password });
      setAuth(r.data.token, r.data.user);
      router.replace("/ops");
    } catch (e) { setErr(errMsg(e)); setBusy(false); }
  };
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "radial-gradient(900px 500px at 70% -10%, #17313b, #0a1016 60%)", padding: 20 }}>
      <form onSubmit={submit} className="card" style={{ width: "100%", maxWidth: 380, padding: 26 }}>
        <div className="row" style={{ marginBottom: 18 }}>
          <span className="brand-mark" style={{ color: "#fff" }}><Icon name="bolt" size={16} stroke={2.4} /></span>
          <div><b>{COMPANY.name}</b><div className="small muted">Staff app</div></div>
        </div>
        <label className="f">Work email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label className="f">Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn block" style={{ marginTop: 8 }} disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
        <p className="small muted" style={{ marginTop: 14 }}>Forgot your password? Ask your branch manager to reset it.</p>
      </form>
    </div>
  );
}
