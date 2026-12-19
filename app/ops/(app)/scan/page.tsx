"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { errMsg } from "@/lib/api";
import { useOps } from "@/lib/useOps";

function ownerIdFrom(text: string) {
  const m = text.match(/\/o\/([A-Za-z0-9-]+)/);
  return (m ? m[1] : text).trim().toUpperCase();
}

// Staff scan the windscreen sticker or Owner Card: the customer, car, package and booking open instantly.
export default function Scan() {
  const ops = useOps();
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [manual, setManual] = useState("");
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("Starting camera...");
  const done = useRef(false);

  const open = async (raw: string) => {
    if (done.current) return;
    done.current = true;
    setStatus("Found. Opening customer...");
    try {
      const r = await ops.get(`/customers/by-owner/${encodeURIComponent(ownerIdFrom(raw))}`);
      router.push(`/ops/customers/${r.data.id}`);
    } catch (e) { setErr(errMsg(e)); done.current = false; setStatus("Point the camera at an Owner QR"); }
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    (async () => {
      // Native app: use the ML Kit scanner (fast, works in low light)
      const cap = (window as any).Capacitor;
      if (cap?.isNativePlatform?.()) {
        try {
          const { BarcodeScanner } = await import("@capacitor-mlkit/barcode-scanning");
          await BarcodeScanner.requestPermissions();
          const { barcodes } = await BarcodeScanner.scan();
          if (barcodes[0]?.rawValue) open(barcodes[0].rawValue);
          return;
        } catch { /* fall back to the web camera */ }
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current || stopped) return;
        video.current.srcObject = stream;
        await video.current.play();
        setStatus("Point the camera at an Owner QR");
        const Detector = (window as any).BarcodeDetector;
        const detector = Detector ? new Detector({ formats: ["qr_code"] }) : null;
        const jsQR = detector ? null : (await import("jsqr")).default;
        const tick = async () => {
          if (stopped || done.current || !video.current) return;
          try {
            if (detector) {
              const codes = await detector.detect(video.current);
              if (codes[0]?.rawValue) return open(codes[0].rawValue);
            } else if (jsQR && canvas.current && video.current.videoWidth) {
              const c = canvas.current, v = video.current;
              c.width = v.videoWidth; c.height = v.videoHeight;
              const ctx = c.getContext("2d", { willReadFrequently: true })!;
              ctx.drawImage(v, 0, 0);
              const img = ctx.getImageData(0, 0, c.width, c.height);
              const code = jsQR(img.data, img.width, img.height);
              if (code?.data) return open(code.data);
            }
          } catch {}
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setStatus("Camera not available. Type the Owner ID below.");
      }
    })();
    return () => { stopped = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="ops-top"><div><h1>Scan Owner QR</h1><p className="muted small">Scan the windscreen sticker or Owner Card to check a customer in.</p></div></div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card" style={{ padding: 10 }}>
          <div style={{ position: "relative", borderRadius: 14, overflow: "hidden", background: "#0a1016", aspectRatio: "1 / 1" }}>
            <video ref={video} muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: "18%", border: "3px solid #4fe3b8", borderRadius: 18, boxShadow: "0 0 0 2000px rgba(0,0,0,.35)" }} />
          </div>
          <canvas ref={canvas} style={{ display: "none" }} />
          <p className="small muted" style={{ textAlign: "center", marginTop: 8 }}><Icon name="scan" size={14} /> {status}</p>
        </div>
        <div className="card">
          <b>Or type the Owner ID</b>
          <form className="row" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); done.current = false; open(manual); }}>
            <input className="input" style={{ marginTop: 0, textTransform: "uppercase", fontFamily: "ui-monospace, monospace" }} placeholder="AB-7K4Q9" value={manual} onChange={(e) => setManual(e.target.value)} />
            <button className="btn" disabled={!manual}>Open</button>
          </form>
          {err && <p className="err">{err}</p>}
        </div>
      </div>
    </>
  );
}
