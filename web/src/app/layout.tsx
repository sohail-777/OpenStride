import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import SiteChrome from "@/components/SiteChrome";
import Toaster from "@/components/Toaster";
import { BRAND, SITE } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${BRAND} · Open-ear bone-conduction headphones for runners & cyclists`, template: `%s · ${BRAND}` },
  description: "Sweatproof open-ear bone-conduction headphones for runners and cyclists who need ambient awareness. Free shipping above ₹999, 12-month warranty.",
  openGraph: { title: BRAND, description: "Hear the music. Hear the road.", type: "website", siteName: BRAND },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0B1F3A", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
        <Providers>
          <SiteChrome>{children}</SiteChrome>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
