"use client";
import { useId } from "react";
// Original, simple side-view car illustrations (sedan, SUV, hatchback), tinted to the car's colour.
// Replaced automatically by real photos once the branch uploads them.
type Props = { body?: string; color?: string; className?: string; label?: string };

const SHAPES: Record<string, { body: string; glass: string; wheels: [number, number]; wy: number }> = {
  Sedan: {
    body: "M40 150c-4-18 4-28 26-32l70-8c40-14 82-46 150-48 44-1 76 8 98 22l40 22 70 10c26 4 40 14 42 30v6z",
    glass: "M170 108c34-26 72-40 118-41 34 0 58 6 74 16l26 25z",
    wheels: [140, 460], wy: 152,
  },
  SUV: {
    body: "M36 150v-30c0-12 8-18 22-20l46-10c8-30 24-46 52-48l222-2c30 2 48 18 64 46l72 18c26 6 40 16 42 30v16z",
    glass: "M118 92c6-24 18-36 40-38l210-1c22 2 36 14 48 39z",
    wheels: [140, 456], wy: 150,
  },
  Hatchback: {
    body: "M56 150c-4-20-2-34 16-40l42-6c12-26 36-44 84-48l146-2c38 2 64 22 84 46l64 12c28 4 42 14 44 32v6z",
    glass: "M132 102c12-22 32-36 70-39l138-2c30 2 52 16 68 41z",
    wheels: [150, 440], wy: 152,
  },
};

function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
}

export default function CarArt({ body = "SUV", color = "#1f4f94", className, label }: Props) {
  const s = SHAPES[body] || SHAPES.SUV;
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 600 200" className={className} role="img" aria-label={label || `${body} illustration`}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, 0.3)} />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.4)} />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b6272" />
          <stop offset="1" stopColor="#141d24" />
        </linearGradient>
      </defs>
      <ellipse cx="300" cy={s.wy + 34} rx="250" ry="9" fill="rgba(0,0,0,.18)" />
      <path d={s.body} fill={`url(#b${id})`} />
      <path d={s.glass} fill={`url(#g${id})`} />
      <path d="M90 128c140-8 280-8 420 0" stroke="rgba(255,255,255,.35)" strokeWidth="2" fill="none" />
      {s.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy={s.wy} r="34" fill="#0d1216" />
          <circle cx={x} cy={s.wy} r="22" fill="#2b343b" stroke="#9aa6ae" strokeWidth="3" />
          <circle cx={x} cy={s.wy} r="5" fill="#c9d1d6" />
        </g>
      ))}
      <path d="M548 128l14 6-2 6-14-4z" fill="#eaf6ff" />
      <path d="M44 124l12-2v8l-12 3z" fill="#e5132f" />
    </svg>
  );
}
