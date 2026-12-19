"use client";
import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";

export default function Unsubscribe({ searchParams }: { searchParams: { t?: string } }) {
  const [msg, setMsg] = useState("Updating your preferences...");
  useEffect(() => {
    api.get("/public/unsubscribe", { params: { t: searchParams.t } }).then((r) => setMsg(r.data.message)).catch((e) => setMsg(errMsg(e)));
  }, [searchParams.t]);
  return <div className="owner-shell" style={{ padding: 30 }}><h2>Email preferences</h2><p style={{ marginTop: 10 }}>{msg}</p></div>;
}
