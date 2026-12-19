"use client";
import { useEffect, useRef } from "react";

// Interior 360° photo, using the open-source Pannellum viewer from a CDN.
export default function Panorama({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!src || !ref.current) return;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js";
    s.onload = () => (window as any).pannellum?.viewer(ref.current, { type: "equirectangular", panorama: src, autoLoad: true, showControls: true });
    document.body.appendChild(s);
  }, [src]);
  if (!src) return null;
  return <div ref={ref} style={{ width: "100%", height: 340, borderRadius: 18, overflow: "hidden" }} />;
}
