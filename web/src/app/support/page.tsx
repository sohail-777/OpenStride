import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, RotateCcw, Package, FileText, LifeBuoy, Mail } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";

export const metadata: Metadata = { title: "Support: warranty, returns & manuals", description: "Register your warranty, request a return or find pairing guides and manuals." };

const items = [
  { icon: ShieldCheck, title: "Register warranty", text: "Add your device serial number to activate faster claims.", href: "/account/devices" },
  { icon: RotateCcw, title: "Returns & warranty claims", text: "Request a return, replacement or repair online.", href: "/account/returns" },
  { icon: Package, title: "Track an order", text: "Use your order number and email.", href: "/track" },
  { icon: FileText, title: "Manuals & pairing", text: "Step-by-step setup, care and cleaning guides.", href: "/learn" },
  { icon: LifeBuoy, title: "FAQs", text: "Quick answers to common questions.", href: "/learn#faqs" },
  { icon: Mail, title: "Contact support", text: "Talk to a human. We reply within 24 hours.", href: "/contact" },
];

export default function Page() {
  return (
    <div className="container-x py-12">
      <Reveal><p className="eyebrow">Support</p><h1 className="h-display mt-1 text-4xl">How can we help?</h1></Reveal>
      <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <StaggerItem key={i.title}><Link href={i.href} className="card group block h-full p-6 transition hover:-translate-y-1 hover:shadow-soft"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand transition group-hover:bg-accent group-hover:text-white"><i.icon className="h-6 w-6" /></span><h2 className="h-display mt-4 text-lg">{i.title}</h2><p className="mt-1 text-sm text-navy-500">{i.text}</p></Link></StaggerItem>
        ))}
      </Stagger>
      <Reveal className="mt-12 rounded-2xl bg-navy-50 p-6"><h2 className="h-display text-xl">Return and warranty at a glance</h2><ul className="mt-3 grid gap-3 text-sm text-navy-600 md:grid-cols-3"><li><b>Change of mind:</b> within 14 days of delivery, unused or lightly used, original packaging.</li><li><b>Wrong or damaged:</b> report within 48 hours with photos.</li><li><b>Warranty:</b> 12 months from delivery for manufacturing defects. <Link href="/policies/returns-refund-warranty" className="font-semibold text-brand">Full policy</Link></li></ul></Reveal>
    </div>
  );
}
