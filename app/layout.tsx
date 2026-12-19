import "./globals.css";
import type { Metadata, Viewport } from "next";
import { COMPANY } from "@/lib/company";
import HomeFab from "@/components/HomeFab";
import TestNotice from "@/components/TestNotice";

export const metadata: Metadata = {
  title: `${COMPANY.name} | Electric and plug-in hybrid cars in Abuja`,
  description: `Explore electric and plug-in hybrid cars at ${COMPANY.name}. Virtual showroom, after-sales packages and one-scan service booking.`,
  openGraph: { title: COMPANY.name, description: "Virtual showroom, after-sales packages and one-scan service booking in Abuja." },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a1016" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><TestNotice variant="banner" />{children}<HomeFab /></body>
    </html>
  );
}
