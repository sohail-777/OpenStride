"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Ear, Droplets, Anchor, BatteryFull, ShieldCheck, Truck, RotateCcw, Bike, Footprints, Dumbbell, Quote } from "lucide-react";
import { useRef } from "react";
import type { Product } from "@/lib/types";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { Reveal, SectionHead, Stagger, StaggerItem, CountUp, SoundRings } from "@/components/Motion";
import FaqAccordion, { type Faq } from "@/components/FaqAccordion";
import NewsletterForm from "@/components/NewsletterForm";
import Stars from "@/components/Stars";

const BENEFITS = [
  { icon: Ear, title: "Ambient awareness", text: "Ears stay open so you hear traffic, bells and people while your music plays." },
  { icon: Droplets, title: "Sweat & rain ready", text: "IP67-class protection (target) built for sweaty miles and wet roads." },
  { icon: Anchor, title: "Secure fit", text: "A flexible wrap-around band that stays put at any pace, in Regular and Compact sizes." },
  { icon: BatteryFull, title: "All-week battery", text: "Up to 9–10 hours of playback with quick charging over a magnetic USB-C cable." },
];
const STEPS = [
  { n: "01", title: "Wear on your cheekbones", text: "The transducers rest just in front of your ears, never inside them." },
  { n: "02", title: "Pair in seconds", text: "Bluetooth 5.3 with multipoint connects your phone and watch together." },
  { n: "03", title: "Hear everything", text: "Music through bone. The world through your open ears." },
];
const ACTIVITIES = [
  { icon: Footprints, label: "Running", href: "/shop?activity=running", text: "Light, bounce-free and sweatproof." },
  { icon: Bike, label: "Cycling", href: "/shop?activity=cycling", text: "Helmet-friendly, wind-tuned mics." },
  { icon: Dumbbell, label: "Gym & commute", href: "/shop?activity=gym", text: "All-day comfort, no ear fatigue." },
];
const REVIEWS = [
  { name: "Aarav S.", role: "Half-marathon runner", text: "I can hear scooters and horns clearly and still enjoy my playlist. The fit is rock solid on long runs.", rating: 5 },
  { name: "Kavya R.", role: "Daily cycle commuter", text: "Slim arms sit under my helmet strap with zero pressure. Calls are clear even with wind.", rating: 5 },
  { name: "Ishaan K.", role: "Gym regular", text: "Sweat is no issue and no ear fatigue after long sessions. Warranty registration took one minute.", rating: 4 },
];

export default function HomeClient({ featured, faqs }: { featured: Product[]; faqs: Faq[] }) {
  const hero = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const rot = useTransform(scrollYProgress, [0, 1], [0, -8]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <>
      {/* HERO */}
      <section ref={hero} className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_75%_40%,rgba(31,111,235,.35),transparent),radial-gradient(40%_40%_at_20%_80%,rgba(255,107,44,.2),transparent)]" />
        <div className="container-x relative grid min-h-[640px] items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div style={{ opacity: fade }}>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="eyebrow">Open-ear bone-conduction</motion.p>
            <h1 className="h-display mt-4 text-5xl !text-white sm:text-6xl lg:text-7xl">
              {["Hear the music.", "Hear the road."].map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span className={`block ${i === 1 ? "text-accent" : ""}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.15 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}>{line}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-6 max-w-lg text-lg leading-relaxed text-navy-200">
              Sweatproof audio gear for runners and cyclists who need ambient awareness. Sound travels through bone while your ears stay free.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary">Shop headphones <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/fit-finder" className="btn border border-white/25 text-white hover:bg-white/10">Find your fit</Link>
            </motion.div>
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-navy-200">
              {[[Truck, "Free shipping ₹999+"], [ShieldCheck, "12-month warranty"], [RotateCcw, "14-day returns"]].map(([I, t]: any) => <li key={t} className="flex items-center gap-2"><I className="h-4 w-4 text-accent" />{t}</li>)}
            </motion.ul>
          </motion.div>
          <div className="relative mx-auto aspect-square w-full max-w-lg">
            <SoundRings />
            <motion.div style={{ y, rotate: rot }} className="absolute inset-0">
              <motion.div className="h-full w-full animate-float" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.3 }}>
                <ProductArt art="headphones" color="#1F6FEB" animated />
              </motion.div>
            </motion.div>
            {[{ t: "IP67-class", c: "left-0 top-10" }, { t: "9h battery", c: "right-0 top-24" }, { t: "30 g", c: "left-6 bottom-16" }].map((b, i) => (
              <motion.span key={b.t} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 + i * 0.15, type: "spring" }} className={`absolute ${b.c} rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur`}>{b.t}</motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-navy-100 bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-10 text-center md:grid-cols-4">
          {[[0, "100", "% open-ear design", ""], [9, "", "h playback (target)", "Up to "], [12, "", " month warranty", ""], [14, "", "-day easy returns", ""]].map(([n, , s, p], i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className="h-display text-4xl">{i === 0 ? <><CountUp to={100} suffix="%" /></> : <CountUp to={n as number} prefix={p as string} />}</p>
              <p className="mt-1 text-sm text-navy-500">{i === 0 ? "ears left open" : (s as string).trim()}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="container-x py-20">
        <SectionHead eyebrow="Built for movement" title="Pick your pace" sub="Whether you chase PBs, commute by bike or lift after work, there is a fit for you." />
        <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {ACTIVITIES.map((a) => (
            <StaggerItem key={a.label}>
              <Link href={a.href} className="group card relative block overflow-hidden p-7 transition hover:-translate-y-1 hover:shadow-soft">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand transition group-hover:bg-accent group-hover:text-white"><a.icon className="h-6 w-6" /></span>
                <h3 className="h-display mt-5 text-xl">{a.label}</h3>
                <p className="mt-1 text-sm text-navy-500">{a.text}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="bg-navy-50 py-20">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4"><SectionHead eyebrow="Best sellers" title="Featured gear" /><Link href="/shop" className="btn btn-outline btn-sm">View all <ArrowRight className="h-3.5 w-3.5" /></Link></div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{featured.map((p, i) => <ProductCard key={p._id} p={p} index={i} />)}</div>
          </div>
        </section>
      )}

      {/* WHY OPEN-EAR */}
      <section className="container-x py-24">
        <SectionHead center eyebrow="Why open-ear?" title="Listen without tuning out" sub="Bone conduction sends sound through your cheekbones, so nothing blocks your ear canals. The result is music you enjoy and a world you can still hear." />
        <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <StaggerItem key={b.title}>
              <div className="card h-full p-6 transition hover:-translate-y-1 hover:shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-white"><b.icon className="h-5 w-5" /></span>
                <h3 className="h-display mt-4 text-lg">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-500">{b.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-10 text-center"><Link href="/why-open-ear" className="btn btn-outline">How it works <ArrowRight className="h-4 w-4" /></Link></Reveal>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative overflow-hidden bg-navy-900 py-24 text-white">
        <div className="container-x relative">
          <SectionHead center eyebrow="How it works" title={<span className="text-white">Three steps to open-ear freedom</span>} />
          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-white/25 to-transparent md:block" />
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.12}>
                <div className="relative rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur">
                  <span className="font-display text-5xl font-bold text-accent/90">{s.n}</span>
                  <h3 className="mt-4 font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-200">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* KITS */}
      <section className="container-x py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          {[{ t: "Runner Kit", d: "Headphones + carry case + reflective armband.", href: "/products/runner-kit", art: "kit-run", c: "#1F6FEB", bg: "from-brand-100 to-white" }, { t: "Cyclist Kit", d: "Helmet-friendly headphones, case and armband.", href: "/products/cyclist-kit", art: "kit-ride", c: "#FF6B2C", bg: "from-accent-100 to-white" }].map((k, i) => (
            <Reveal key={k.t} delay={i * 0.1}>
              <Link href={k.href} className={`group relative flex items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${k.bg} p-8 transition hover:shadow-soft`}>
                <div className="max-w-[55%]"><p className="eyebrow">Save ₹1,400</p><h3 className="h-display mt-2 text-3xl">{k.t}</h3><p className="mt-2 text-sm text-navy-600">{k.d}</p><span className="btn btn-dark btn-sm mt-6">Shop kit <ArrowRight className="h-3.5 w-3.5" /></span></div>
                <motion.div whileHover={{ rotate: -4, scale: 1.05 }} className="h-48 w-48 shrink-0 sm:h-56 sm:w-56"><ProductArt art={k.art} color={k.c} /></motion.div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="bg-navy-50 py-20">
        <div className="container-x">
          <SectionHead eyebrow="Loved on the road" title="Runners and cyclists, in their words" />
          <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <StaggerItem key={r.name}>
                <figure className="card h-full p-6"><Quote className="h-6 w-6 text-accent" /><blockquote className="mt-3 text-sm leading-relaxed text-navy-700">{r.text}</blockquote><figcaption className="mt-5 flex items-center justify-between"><div><p className="text-sm font-semibold">{r.name}</p><p className="text-xs text-navy-400">{r.role}</p></div><Stars value={r.rating} /></figcaption></figure>
              </StaggerItem>
            ))}
          </Stagger>
          <p className="mt-6 text-center text-xs text-navy-400">Sample testimonials for demonstration. Replace with verified customer reviews before launch.</p>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="container-x grid gap-10 py-24 lg:grid-cols-[1fr_1.4fr]">
          <SectionHead eyebrow="Questions" title="Everything you want to know" sub="Short answers to the questions we hear most. Still unsure? Our team replies within 24 hours." />
          <Reveal><FaqAccordion faqs={faqs.slice(0, 6)} /><Link href="/learn" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">See all FAQs <ArrowRight className="h-4 w-4" /></Link></Reveal>
        </section>
      )}

      {/* NEWSLETTER */}
      <section className="container-x pb-4">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-600 px-8 py-14 text-white sm:px-14">
            <SoundRings className="opacity-40" />
            <div className="relative grid items-center gap-8 md:grid-cols-2">
              <div><h2 className="h-display text-3xl !text-white">Join the run club</h2><p className="mt-3 text-navy-200">Training tips, new drops and members-only offers. No spam, unsubscribe anytime.</p></div>
              <NewsletterForm dark source="home" />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
