import type { Metadata } from "next";
import Link from "next/link";
import { Ear, ShieldCheck, Volume2, Waves, TriangleAlert } from "lucide-react";
import { Reveal, SectionHead, Stagger, StaggerItem, SoundRings } from "@/components/Motion";
import ProductArt from "@/components/ProductArt";

export const metadata: Metadata = { title: "Why open-ear? How bone conduction works", description: "Learn how bone-conduction headphones work, what to expect from the sound, and how to use them safely while running or cycling." };

const compare = [["Ear canal", "Fully open", "Sealed or blocked", "Open, speaker aimed at ear"], ["Awareness of surroundings", "High", "Low to medium", "High"], ["Fit during sport", "Wrap-around, very stable", "Can loosen with sweat", "Clip or hook, varies"], ["Deep bass", "Lighter", "Strongest", "Moderate"], ["Typical weight", "Very light", "Light", "Heavier"]];

export default function Page() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 py-20 text-white">
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-2">
          <Reveal><p className="eyebrow">Why open-ear</p><h1 className="h-display mt-3 text-4xl !text-white sm:text-5xl">Sound through bone. Ears left open.</h1><p className="mt-5 max-w-lg text-navy-200">Bone-conduction headphones rest on your cheekbones and send sound as tiny vibrations to your inner ear. Nothing goes in your ears, so the world stays audible.</p><div className="mt-7 flex gap-3"><Link href="/shop" className="btn btn-primary">Shop headphones</Link><Link href="/fit-finder" className="btn border border-white/25 text-white hover:bg-white/10">Fit finder</Link></div></Reveal>
          <div className="relative mx-auto aspect-square w-full max-w-md"><SoundRings /><div className="absolute inset-0 animate-float"><ProductArt art="headphones" color="#FF6B2C" animated /></div></div>
        </div>
      </section>

      <section className="container-x py-20">
        <SectionHead eyebrow="How it works" title="From your phone to your inner ear" />
        <Stagger className="mt-10 grid gap-5 md:grid-cols-4">
          {[["Bluetooth audio", "Your phone or watch streams audio to the headphones."], ["Transducers vibrate", "Small drivers on the cheekbones convert the signal into vibrations."], ["Bone carries sound", "Vibrations travel through the bone straight to the cochlea."], ["You hear both", "Music through bone, surroundings through your open ears."]].map(([t, d], i) => (
            <StaggerItem key={t}><div className="card h-full p-6"><span className="font-display text-4xl font-bold text-accent">0{i + 1}</span><h3 className="h-display mt-3 text-lg">{t}</h3><p className="mt-2 text-sm text-navy-500">{d}</p></div></StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="bg-navy-50 py-20">
        <div className="container-x">
          <SectionHead eyebrow="Honest expectations" title="What to expect from the sound" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[[Volume2, "Voices and podcasts shine", "Mid-range clarity is excellent, so spoken word and vocals sound natural."], [Waves, "Lighter bass", "You will feel vibration rather than deep thump. If heavy bass matters most, in-ear headphones may suit you better."], [Ear, "Some sound leakage", "At normal levels very little. At high volume, people very close to you may hear a faint sound."]].map(([I, t, d]: any) => (
              <Reveal key={t}><div className="card h-full p-6"><I className="h-7 w-7 text-brand" /><h3 className="h-display mt-4 text-lg">{t}</h3><p className="mt-2 text-sm leading-relaxed text-navy-500">{d}</p></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <SectionHead eyebrow="Safety & awareness" title="Stay aware, stay safe" />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Reveal><ul className="space-y-4">{["Hearing your surroundings helps you notice vehicles, bells, sirens and people.", "Keep the volume at a level where you can still hear what is around you.", "Follow local traffic laws about using headphones while running, cycling or driving.", "Open-ear audio supports awareness; it does not replace looking and paying attention.", "Take breaks during long listening sessions."].map((t) => <li key={t} className="flex gap-3 text-navy-700"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />{t}</li>)}</ul></Reveal>
          <Reveal delay={0.1}><div className="rounded-2xl border border-amber-200 bg-amber-50 p-6"><p className="flex items-center gap-2 font-semibold text-amber-900"><TriangleAlert className="h-5 w-5" />A note on claims</p><p className="mt-2 text-sm leading-relaxed text-amber-900/80">We never promise that headphones make an activity “safe”. They are designed so that your ears stay open, and it is always your responsibility to stay alert.</p></div></Reveal>
        </div>
      </section>

      <section className="container-x pb-20">
        <SectionHead eyebrow="Bone vs air vs in-ear" title="How do the designs compare?" />
        <Reveal className="mt-8 overflow-x-auto rounded-2xl border border-navy-100"><table className="table-x min-w-[560px]"><thead><tr><th /><th>Bone conduction</th><th>In-ear earbuds</th><th>Air-conduction open-ear</th></tr></thead><tbody>{compare.map((r) => <tr key={r[0]}><td className="font-semibold">{r[0]}</td>{r.slice(1).map((c, i) => <td key={i} className={i === 0 ? "bg-brand-100/40 font-medium" : ""}>{c}</td>)}</tr>)}</tbody></table></Reveal>
      </section>
    </>
  );
}
