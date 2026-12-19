"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

// A Home button on every public page (not on the home page itself or inside the staff app).
export default function HomeFab() {
  const path = usePathname() || "/";
  if (path === "/" || path.startsWith("/ops")) return null;
  return <Link href="/" className="home-fab no-print" aria-label="Back to home"><Icon name="home" size={18} /> Home</Link>;
}
