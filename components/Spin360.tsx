"use client";
import { useRef, useState } from "react";
import CarArt from "./CarArt";
import Icon from "./Icon";

// 360° exterior view: drag (or swipe) across 24-36 photos taken around the car.
// Without photos yet, it shows the illustration with a note.
export default function Spin360({ frames, body, color, model }: { frames: string[]; body: string; color: string; model: string }) {
  const [i, setI] = useState(0);
  const start = useRef<{ x: number; i: number } | null>(null);
  if (!frames?.length) {
    return (
      <div style={{ background: "linear-gradient(180deg,#eef2f4,#dfe6ea)", borderRadius: 18, padding: "26px 14px 10px", position: "relative" }}>
        <CarArt body={body} color={color} label={model} />
        <p className="small muted" style={{ textAlign: "center", marginTop: 6 }}>
          <Icon name="rotate" size={14} className="inline" /> 360° view appears here once the branch uploads photos of this car.
        </p>
      </div>
    );
  }
  const onDown = (x: number) => (start.current = { x, i });
  const onMove = (x: number) => {
    if (!start.current) return;
    const step = Math.round((x - start.current.x) / 12);
    const n = frames.length;
    setI((((start.current.i - step) % n) + n) % n);
  };
  return (
    <div
      style={{ borderRadius: 18, overflow: "hidden", cursor: "grab", touchAction: "pan-y", background: "#eef2f4", userSelect: "none" }}
      onMouseDown={(e) => onDown(e.clientX)} onMouseMove={(e) => onMove(e.clientX)} onMouseUp={() => (start.current = null)}
      onMouseLeave={() => (start.current = null)} onTouchStart={(e) => onDown(e.touches[0].clientX)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)} onTouchEnd={() => (start.current = null)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={frames[i]} alt={`${model}, view ${i + 1} of ${frames.length}`} draggable={false} style={{ width: "100%" }} />
      <p className="small muted" style={{ textAlign: "center", padding: 8 }}>Drag to turn the car</p>
    </div>
  );
}
