import Link from "next/link";
import { Logo } from "./Header";
import NewsletterForm from "./NewsletterForm";
import { BRAND } from "@/lib/format";

const cols = [
  { title: "Shop", links: [["All products", "/shop"], ["Headphones", "/shop?category=headphones"], ["Kits & bundles", "/shop?category=bundles"], ["Accessories", "/shop?category=accessories"], ["Compare models", "/compare"]] },
  { title: "Learn", links: [["Why open-ear?", "/why-open-ear"], ["Fit finder", "/fit-finder"], ["Guides & FAQs", "/learn"], ["About us", "/policies/about"]] },
  { title: "Support", links: [["Track order", "/track"], ["Warranty & returns", "/support"], ["Contact us", "/contact"], ["My devices", "/account/devices"]] },
  { title: "Policies", links: [["Privacy policy", "/policies/privacy-policy"], ["Terms & conditions", "/policies/terms-and-conditions"], ["Shipping policy", "/policies/shipping-policy"], ["Returns, refund & warranty", "/policies/returns-refund-warranty"], ["Grievance officer", "/policies/grievance-officer"]] },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-navy-900 text-navy-200">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-300">Sweatproof open-ear headphones for runners and cyclists who need to hear the world as well as their music.</p>
          <div className="mt-6"><p className="mb-3 text-sm font-semibold text-white">Join the run club</p><NewsletterForm dark /></div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[.18em] text-white">{c.title}</h3>
              <ul className="space-y-2.5 text-sm">{c.links.map(([l, h]) => <li key={l}><Link href={h} className="text-navy-300 transition hover:text-white">{l}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-navy-700">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-navy-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND}. All rights reserved. Prices include GST.</p>
          <p>Headphones do not replace awareness of your surroundings. Follow local traffic laws.</p>
        </div>
      </div>
    </footer>
  );
}
