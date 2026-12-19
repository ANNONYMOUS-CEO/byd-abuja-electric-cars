"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

// Animated hero: an electric car laps an oval road around a glowing charger, with the
// occasional "boost". Optional electric-motor sound (off by default; tap to turn on).
export default function HeroTrack({ color = "#1f4f94", model = "" }: { color?: string; model?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [sound, setSound] = useState(false);
  const [boost, setBoost] = useState(false);
  const audio = useRef<{ ctx: AudioContext; o1: OscillatorNode; o2: OscillatorNode; g: GainNode } | null>(null);
  const speedRef = useRef(1);

  // ---- sound: two soft oscillators whose pitch follows the car's speed (an EV "whine") ----
  useEffect(() => {
    if (!sound) {
      audio.current?.g.gain.setTargetAtTime(0, audio.current.ctx.currentTime, 0.1);
      return;
    }
    if (!audio.current) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const g = ctx.createGain(); g.gain.value = 0;
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400;
      const o1 = ctx.createOscillator(); o1.type = "sine";
      const o2 = ctx.createOscillator(); o2.type = "triangle";
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(ctx.destination);
      o1.start(); o2.start();
      audio.current = { ctx, o1, o2, g };
    }
    audio.current.ctx.resume();
    audio.current.g.gain.setTargetAtTime(0.045, audio.current.ctx.currentTime, 0.2);
  }, [sound]);
  useEffect(() => () => { audio.current?.ctx.close(); }, []);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = performance.now(), angle = Math.PI / 2, speed = 1, nextBoost = 4, t = 0;
    const trail: { x: number; y: number; a: number }[] = [];
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const drawCar = (x: number, y: number, heading: number, scale: number) => {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(heading); ctx.scale(scale, scale);
      // headlight beams
      const beam = ctx.createLinearGradient(22, 0, 90, 0);
      beam.addColorStop(0, "rgba(255,255,220,.35)"); beam.addColorStop(1, "rgba(255,255,220,0)");
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(22, -7); ctx.lineTo(90, -22); ctx.lineTo(90, 22); ctx.lineTo(22, 7); ctx.fill();
      // shadow
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(2, 3, 27, 14, 0, 0, Math.PI * 2); ctx.fill();
      // body
      const body = ctx.createLinearGradient(0, -12, 0, 12);
      body.addColorStop(0, color); body.addColorStop(.5, "#ffffff55"); body.addColorStop(.55, color); body.addColorStop(1, "#00000088");
      ctx.fillStyle = color; roundRect(-25, -12, 50, 24, 8); ctx.fill();
      ctx.fillStyle = body; roundRect(-25, -12, 50, 24, 8); ctx.fill();
      // glass
      ctx.fillStyle = "#0f1b24"; roundRect(-6, -9, 18, 18, 4); ctx.fill();
      ctx.fillStyle = "#1e3240"; roundRect(-17, -8, 9, 16, 3); ctx.fill();
      // lights
      ctx.fillStyle = "#e8f7ff"; ctx.fillRect(22, -10, 3, 5); ctx.fillRect(22, 5, 3, 5);
      ctx.fillStyle = "#ff2b44"; ctx.fillRect(-25, -10, 2, 6); ctx.fillRect(-25, 4, 2, 6);
      ctx.restore();
    };
    function roundRect(x: number, y: number, w: number, h: number, r: number) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible) return;
      t += dt;
      // boost every few seconds
      const target = reduce ? 0.35 : t > nextBoost && t < nextBoost + 2.2 ? 2.6 : 1;
      if (!reduce && t > nextBoost + 2.2) nextBoost = t + 5 + Math.random() * 4;
      speed += (target - speed) * Math.min(1, dt * 2.5);
      speedRef.current = speed;
      setBoost(speed > 1.8);
      angle += dt * 0.75 * speed;

      const W = cv.clientWidth, H = cv.clientHeight;
      const cx = W / 2, cy = H * 0.55, rx = W * 0.4, ry = H * 0.3;
      ctx.clearRect(0, 0, W, H);
      if (rx < 60 || ry < 60) return; // not laid out yet

      // ground glow
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx * 1.2);
      g.addColorStop(0, "rgba(79,227,184,.16)"); g.addColorStop(1, "rgba(79,227,184,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // road
      ctx.lineWidth = 46; ctx.strokeStyle = "#1a242c";
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.55)";
      [23, -23].forEach((o) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx + o, ry + o, 0, 0, Math.PI * 2); ctx.stroke(); });
      ctx.setLineDash([14, 16]); ctx.lineDashOffset = -t * 60 * speed; ctx.strokeStyle = "rgba(255,214,92,.8)";
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // infield + charger
      ctx.fillStyle = "rgba(19,51,43,.55)"; ctx.beginPath(); ctx.ellipse(cx, cy, rx - 26, ry - 26, 0, 0, Math.PI * 2); ctx.fill();
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.fillStyle = `rgba(79,227,184,${0.15 + pulse * 0.25})`; ctx.beginPath(); ctx.arc(cx, cy - 6, 30 + pulse * 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0b6b54"; roundRect(cx - 13, cy - 30, 26, 44, 6); ctx.fill();
      ctx.fillStyle = "#4fe3b8"; ctx.beginPath(); ctx.moveTo(cx + 2, cy - 24); ctx.lineTo(cx - 6, cy - 6); ctx.lineTo(cx, cy - 6); ctx.lineTo(cx - 2, cy + 8); ctx.lineTo(cx + 7, cy - 11); ctx.lineTo(cx + 1, cy - 11); ctx.closePath(); ctx.fill();
      // little trees
      [[-.75, -.55], [.7, -.6], [-.85, .1], [.88, .2]].forEach(([fx, fy]) => {
        const x = cx + fx * rx * 1.12, y = cy + fy * ry * 1.4;
        ctx.fillStyle = "rgba(47,93,58,.9)"; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      });

      // car (bigger when nearer the viewer)
      const x = cx + rx * Math.cos(angle), y = cy + ry * Math.sin(angle);
      const heading = Math.atan2(ry * Math.cos(angle), -rx * Math.sin(angle));
      const scale = 0.85 + 0.35 * ((Math.sin(angle) + 1) / 2);
      trail.push({ x, y, a: speed > 1.6 ? 0.5 : 0 });
      if (trail.length > 26) trail.shift();
      trail.forEach((p, i) => {
        if (!p.a) return;
        ctx.fillStyle = `rgba(79,227,184,${(i / trail.length) * p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 6 * (i / trail.length) * scale, 0, Math.PI * 2); ctx.fill();
      });
      drawCar(x, y, heading, scale);

      if (audio.current) {
        const f = 180 + speed * 260;
        audio.current.o1.frequency.setTargetAtTime(f, audio.current.ctx.currentTime, 0.08);
        audio.current.o2.frequency.setTargetAtTime(f * 1.5 + 3, audio.current.ctx.currentTime, 0.08);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); io.disconnect(); };
  }, [color]);

  return (
    <div className="track-wrap">
      <canvas ref={canvas} className="track" role="img" aria-label={`${model || "Electric car"} driving around a road with a charger in the middle`} />
      <div className={`boost-tag ${boost ? "on" : ""}`}>Instant torque ⚡</div>
      <button className="sound-btn" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"}>
        <Icon name={sound ? "volume" : "mute"} size={16} /> {sound ? "Sound on" : "Sound off"}
      </button>
      {model && <div className="track-label">{model}</div>}
    </div>
  );
}
