"use client";
import { useRef } from "react";
import Icon from "./Icon";

// Swipeable row (touch or trackpad), with arrow buttons on desktop.
export default function Slider({ children, title, action }: { children: React.ReactNode; title?: React.ReactNode; action?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div>
      <div className="row between wrap-row" style={{ marginBottom: 6 }}>
        <div>{title}</div>
        <div className="row">{action}<div className="slider-arrows"><button onClick={() => go(-1)} aria-label="Previous"><Icon name="back" size={18} /></button><button onClick={() => go(1)} aria-label="Next"><Icon name="arrow" size={18} /></button></div></div>
      </div>
      <div className="slider" ref={ref}>{children}</div>
    </div>
  );
}
