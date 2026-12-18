"use client";
import { usePathname } from "next/navigation";
import AnnouncementBar from "./AnnouncementBar";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";

// The storefront chrome (announcement bar, header, footer, cart drawer) is hidden inside the admin console,
// which brings its own sidebar layout.
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <main id="main">{children}</main>;
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}
