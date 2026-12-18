import type { Metadata } from "next";
import Link from "next/link";
import { Footprints, Bike, Bluetooth, Droplets } from "lucide-react";
import FaqAccordion, { type Faq } from "@/components/FaqAccordion";
import { serverGet } from "@/lib/server";
import { Reveal, SectionHead, Stagger, StaggerItem } from "@/components/Motion";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Learn: guides & FAQs", description: "Pairing, care, running and cycling guides plus answers to common questions about open-ear bone-conduction headphones." };

const guides = [
  { icon: Bluetooth, title: "Pair and set up", steps: ["Charge fully with the magnetic cable.", "Hold the multi-function button for 3 seconds until the light blinks.", "Select your headphones in Bluetooth settings.", "Use multipoint to connect a second device such as your watch."] },
  { icon: Droplets, title: "Care and cleaning", steps: ["Wipe with a soft damp cloth after sweaty sessions.", "Keep the charging contacts dry before plugging in.", "Do not submerge or swim with them.", "Store in the case away from heat."] },
  { icon: Footprints, title: "Running tips", steps: ["Choose the size that sits on your cheekbones, not your ears.", "Start at a lower volume and increase gradually.", "Wear the band below the back of your head for the best stability."] },
  { icon: Bike, title: "Cycling tips", steps: ["Place helmet straps over or behind the arms.", "Keep volume moderate so you can hear traffic.", "Use the wind-reduced mic setting for calls.", "Follow local rules about headphone use."] },
];

export default async function LearnPage() {
  const { data } = await serverGet<{ data?: Faq[] }>("/content/faqs", {});
  const faqs: Faq[] = (data as any)?.data || [];
  return (
    <div className="container-x py-12">
      <Reveal><p className="eyebrow">Learn</p><h1 className="h-display mt-1 text-4xl">Guides & FAQs</h1><p className="mt-2 max-w-xl text-navy-500">Everything from pairing to care, and honest answers about how open-ear audio works.</p></Reveal>
      <Stagger className="mt-10 grid gap-5 md:grid-cols-2">
        {guides.map((g) => (
          <StaggerItem key={g.title}><div className="card h-full p-6"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand"><g.icon className="h-5 w-5" /></span><h2 className="h-display text-xl">{g.title}</h2></div><ol className="mt-4 space-y-2 text-sm text-navy-600">{g.steps.map((s, i) => <li key={s} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white">{i + 1}</span>{s}</li>)}</ol></div></StaggerItem>
        ))}
      </Stagger>
      <section className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.6fr]" id="faqs">
        <SectionHead eyebrow="FAQs" title="Frequently asked questions" sub={<>Cannot find your answer? <Link href="/contact" className="font-semibold text-brand">Contact us</Link>.</>} />
        <Reveal>{faqs.length ? <FaqAccordion faqs={faqs} /> : <p className="text-sm text-navy-500">FAQs are loading. Please check back shortly.</p>}</Reveal>
      </section>
    </div>
  );
}
