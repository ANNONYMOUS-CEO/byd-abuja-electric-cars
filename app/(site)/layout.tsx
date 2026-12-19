import Link from "next/link";
import SiteHeader, { Brand } from "@/components/SiteHeader";
import Icon from "@/components/Icon";
import { COMPANY } from "@/lib/company";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <footer className="site-foot">
        <div className="wrap grid g3">
          <div>
            <Brand />
            <p style={{ marginTop: 10 }}>Electric and plug-in hybrid cars, after-sales care and charging in Abuja.</p>
          </div>
          <div>
            <b style={{ color: "#fff" }}>Visit</b>
            <p>{COMPANY.address}<br />{COMPANY.hours}</p>
          </div>
          <div>
            <b style={{ color: "#fff" }}>Talk to us</b>
            <p><a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}>{COMPANY.phone}</a><br />
              <a href={`https://wa.me/${COMPANY.whatsapp}`}>WhatsApp us</a></p>
            <p className="small" style={{ marginTop: 10 }}><Link href="/contact">Privacy and data requests</Link></p>
          </div>
        </div>
      </footer>
      <a className="wa-fab" href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent("Hello, I'd like to know more about your cars.")}`} aria-label="Chat on WhatsApp">
        <Icon name="whatsapp" size={28} />
      </a>
    </>
  );
}
