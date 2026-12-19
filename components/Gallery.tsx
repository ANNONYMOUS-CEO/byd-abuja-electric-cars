"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Spin360 from "./Spin360";

function embed(url: string) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

// Swipeable showroom gallery: 360° view, real photos and videos, with dots and thumbnails.
export default function Gallery({ car }: { car: any }) {
  const slides: { kind: string; src: string }[] = [
    ...(car.videos || []).map((v: string) => ({ kind: "video", src: v })),
    ...(car.images || []).map((i: string) => ({ kind: "image", src: i })),
  ];
  const hasSpin = (car.spin || []).length > 0;
  const total = slides.length + (hasSpin || slides.length === 0 ? 1 : 0);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = track.current; if (!el) return;
    const on = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  const go = (n: number) => track.current?.scrollTo({ left: n * (track.current.clientWidth), behavior: "smooth" });

  return (
    <div>
      <div className="gallery">
        <div className="gallery-track" ref={track}>
          {(hasSpin || slides.length === 0) && <div style={{ background: "#eef2f4" }}><Spin360 frames={car.spin} body={car.bodyType} color={car.colorHex} model={car.model} /></div>}
          {slides.map((s, n) => {
            if (s.kind === "image") return <div key={n}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s.src} alt={`${car.model} photo ${n + 1}`} loading="lazy" /></div>;
            const e = embed(s.src);
            return <div key={n}>{e ? <iframe src={e} title={`${car.model} video`} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" /> : <video src={s.src} controls playsInline preload="metadata" />}</div>;
          })}
        </div>
        {total > 1 && <>
          <button className="gallery-nav prev" onClick={() => go(Math.max(0, i - 1))} aria-label="Previous"><Icon name="back" size={18} /></button>
          <button className="gallery-nav next" onClick={() => go(Math.min(total - 1, i + 1))} aria-label="Next"><Icon name="arrow" size={18} /></button>
          <div className="gallery-dots">{Array.from({ length: total }).map((_, n) => <button key={n} className={n === i ? "on" : ""} onClick={() => go(n)} aria-label={`Slide ${n + 1}`} />)}</div>
        </>}
      </div>
      {(car.images || []).length > 1 && (
        <div className="thumbs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {car.images.map((src: string, n: number) => { const idx = n + (car.videos || []).length + (hasSpin || slides.length === 0 ? 1 : 0); return <button key={src} className={i === idx ? "on" : ""} onClick={() => go(idx)}><img src={src} alt="" /></button>; })}
        </div>
      )}
    </div>
  );
}
