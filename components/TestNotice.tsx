"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

// Shown only in the test version (when NEXT_PUBLIC_TEST_WHATSAPP is set).
// Tells people to join the WhatsApp test line first so our messages reach them.
const WA = (process.env.NEXT_PUBLIC_TEST_WHATSAPP || "").replace(/\D/g, "");
const CODE = process.env.NEXT_PUBLIC_TEST_JOIN_CODE || "";
export const TEST_MODE = Boolean(WA && CODE);
const link = `https://wa.me/${WA}?text=${encodeURIComponent(CODE)}`;
const pretty = WA ? "+" + WA.replace(/^(\d)(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3 $4") : "";

export default function TestNotice({ variant = "inline" }: { variant?: "banner" | "inline" }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    if (variant !== "banner") return setHidden(false);
    try { setHidden(sessionStorage.getItem("test-notice") === "off"); } catch { setHidden(false); }
  }, [variant]);
  if (!TEST_MODE || hidden) return null;

  if (variant === "banner") {
    return (
      <div className="test-banner" role="note">
        <span><b>Test version.</b> To receive our WhatsApp messages, first send <code>{CODE}</code> to {pretty} on WhatsApp.</span>
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn sm">Join on WhatsApp</a>
        <button aria-label="Hide" onClick={() => { try { sessionStorage.setItem("test-notice", "off"); } catch {} setHidden(true); }}><Icon name="x" size={16} /></button>
      </div>
    );
  }
  return (
    <div className="test-inline" role="note">
      <b>Testing:</b> messages are sent on WhatsApp and SMS. On WhatsApp, send <code>{CODE}</code> to {pretty} first, or they won&apos;t reach you. SMS only reaches phones registered for the test.
      <a href={link} target="_blank" rel="noopener noreferrer">Join on WhatsApp now</a>
    </div>
  );
}
