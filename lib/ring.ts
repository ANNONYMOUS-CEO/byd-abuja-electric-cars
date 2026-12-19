"use client";
// Call-style ringtone made with the Web Audio API (no sound files needed).
let ctx: AudioContext | null = null;
let timer: any = null;

export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}

function burst() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [0, 0.25].forEach((off) => {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(880, t + off);
    o.frequency.setValueAtTime(660, t + off + 0.1);
    g.gain.setValueAtTime(0.0001, t + off);
    g.gain.exponentialRampToValueAtTime(0.35, t + off + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.22);
    o.connect(g).connect(ctx!.destination);
    o.start(t + off);
    o.stop(t + off + 0.24);
  });
}

export function startRing() {
  unlockAudio();
  stopRing();
  burst();
  timer = setInterval(() => {
    burst();
    try { navigator.vibrate?.([300, 150, 300]); } catch {}
  }, 1600);
}

export function stopRing() {
  if (timer) clearInterval(timer);
  timer = null;
}
