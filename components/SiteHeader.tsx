"use client";
import Link from "next/link";
import { useState } from "react";
import { COMPANY } from "@/lib/company";
import Icon from "./Icon";

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark"><Icon name="bolt" size={17} stroke={2.4} /></span>
      {COMPANY.name}
    </span>
  );
}

// No staff or customer login links anywhere on the public site (by design).
export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-head">
      <div className="wrap bar">
        <Link href="/"><Brand /></Link>
        <nav className={`site-nav ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
          <Link href="/showroom">Showroom</Link>
          <Link href="/book-service">Book a service</Link>
          <Link href="/packages">Packages</Link>
          <Link href="/trade-in">Trade-in</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="row">
          <Link href="/help" className="btn sm danger"><Icon name="sos" size={16} /><span>Help<span className="hide-sm"> on the road</span></span></Link>
          <button className="site-burger" aria-label="Menu" onClick={() => setOpen(!open)}>Menu</button>
        </div>
      </div>
    </header>
  );
}
