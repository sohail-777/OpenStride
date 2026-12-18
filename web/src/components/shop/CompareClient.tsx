"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import type { Product } from "@/lib/types";
import ProductArt from "@/components/ProductArt";
import { inr } from "@/lib/format";
import { Reveal } from "@/components/Motion";
import { Check } from "lucide-react";

export default function CompareClient({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>(products.slice(0, 3).map((p) => p._id));
  const sel = products.filter((p) => ids.includes(p._id));
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 3 ? cur : [...cur, id]));
  const groups = Array.from(new Set(sel.flatMap((p) => p.specs.map((g) => g.group))));
  const val = (p: Product, g: string, l: string) => p.specs.find((x) => x.group === g)?.items.find((i) => i.label === l)?.value || "–";
  const labels = (g: string) => Array.from(new Set(sel.flatMap((p) => p.specs.find((x) => x.group === g)?.items.map((i) => i.label) || [])));
  const cols = `160px repeat(${Math.max(sel.length, 1)}, minmax(180px, 1fr))`;

  return (
    <div className="container-x py-12">
      <Reveal><p className="eyebrow">Compare</p><h1 className="h-display mt-1 text-4xl">Find your match</h1><p className="mt-2 max-w-xl text-navy-500">Pick up to three models. Values marked “target” are planning figures pending manufacturer test reports.</p></Reveal>
      <div className="mt-8 flex flex-wrap gap-2">{products.map((p) => <button key={p._id} onClick={() => toggle(p._id)} aria-pressed={ids.includes(p._id)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${ids.includes(p._id) ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 hover:border-navy-900"}`}>{ids.includes(p._id) && <Check className="mr-1 inline h-3.5 w-3.5" />}{p.name}</button>)}</div>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-navy-100">
        <div className="min-w-[640px]">
          <div className="grid" style={{ gridTemplateColumns: cols }}>
            <div className="bg-navy-50 p-4" />
            <AnimatePresence mode="popLayout">
              {sel.map((p) => (
                <motion.div layout key={p._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="border-l border-navy-100 p-4 text-center">
                  <div className="mx-auto h-32 w-40"><ProductArt art={p.art} color={p.variants[0]?.colourHex} /></div>
                  <p className="font-display font-semibold">{p.name}</p><p className="text-lg font-bold">{inr(p.price)}</p>
                  <Link href={`/products/${p.slug}`} className="btn btn-primary btn-sm mt-3">View</Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {[{ l: "Best for", f: (p: Product) => p.activities.join(", ") }, { l: "Warranty", f: (p: Product) => `${p.warrantyMonths} months` }, { l: "Sizes", f: (p: Product) => Array.from(new Set(p.variants.map((v) => v.size))).join(" / ") }, { l: "Rating", f: (p: Product) => (p.ratingCount ? `${p.ratingAvg} (${p.ratingCount})` : "–") }].map((r) => (
            <div key={r.l} className="grid border-t border-navy-100" style={{ gridTemplateColumns: cols }}><div className="bg-navy-50 p-4 text-sm font-semibold">{r.l}</div>{sel.map((p) => <div key={p._id} className="border-l border-navy-100 p-4 text-center text-sm capitalize">{r.f(p)}</div>)}</div>
          ))}
          {groups.map((g) => (
            <div key={g}>
              <div className="border-t border-navy-100 bg-navy-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white">{g}</div>
              {labels(g).map((l, i) => (
                <div key={l} className={`grid border-t border-navy-100 ${i % 2 ? "bg-navy-50/40" : ""}`} style={{ gridTemplateColumns: cols }}><div className="p-4 text-sm text-navy-500">{l}</div>{sel.map((p) => <div key={p._id} className="border-l border-navy-100 p-4 text-center text-sm">{val(p, g, l)}</div>)}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <Reveal className="mt-10 rounded-2xl bg-navy-50 p-6"><h2 className="h-display text-xl">Bone conduction vs air-conduction open-ear</h2><p className="mt-2 max-w-3xl text-sm leading-relaxed text-navy-600">Bone-conduction headphones like ours send vibrations through your cheekbones, leaving the ear canal completely open. Air-conduction open-ear earbuds aim small speakers at your ear and are often heavier and pricier. Bone conduction usually offers a more secure, lighter fit for sport, with a little less deep bass.</p></Reveal>
    </div>
  );
}
