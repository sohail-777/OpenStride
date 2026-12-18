"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { inr, discountPct } from "@/lib/format";
import ProductArt from "./ProductArt";
import Stars from "./Stars";
import { useCart } from "@/lib/hooks";
import { useState } from "react";

const BADGES: Record<string, string> = { headphones: "Headphones", accessories: "Accessory", bundles: "Kit", spares: "Spare" };

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add } = useCart();
  const [hex, setHex] = useState(p.variants[0]?.colourHex || "#111827");
  const first = p.variants.find((v) => v.available > 0) || p.variants[0];
  const out = p.variants.every((v) => v.available <= 0);
  const off = discountPct(p.price, p.mrp);
  const colours = Array.from(new Map(p.variants.filter((v) => v.colourHex).map((v) => [v.colourHex, v])).values());
  const pickable = p.variants.length === 1; // single-variant items can be added straight from the card

  return (
    <motion.article layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.04 }} whileHover={{ y: -6 }}
      className="group card relative overflow-hidden transition-shadow hover:shadow-soft">
      <Link href={`/products/${p.slug}`} className="block" aria-label={p.name}>
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-navy-50 to-brand-100/60">
          <motion.div className="absolute inset-0 p-6" whileHover={{ scale: 1.06, rotate: -1.5 }} transition={{ type: "spring", stiffness: 200, damping: 16 }}>
            <ProductArt art={p.art} color={hex} />
          </motion.div>
          <div className="absolute left-3 top-3 flex gap-2">
            <span className="chip bg-white/90 backdrop-blur">{BADGES[p.category]}</span>
            {off > 0 && <span className="chip bg-accent text-white">{off}% off</span>}
          </div>
          {out && <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-navy-700">Out of stock</div>}
        </div>
      </Link>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${p.slug}`} className="font-display text-base font-semibold leading-snug text-navy-900 hover:text-brand">{p.name}</Link>
          {p.ratingCount > 0 && <Stars value={p.ratingAvg} count={p.ratingCount} size={12} />}
        </div>
        <p className="line-clamp-2 text-sm text-navy-500">{p.shortDescription}</p>
        {colours.length > 1 && (
          <div className="flex gap-1.5" aria-label="Colours">
            {colours.map((v) => (
              <button key={v.colourHex} onMouseEnter={() => setHex(v.colourHex!)} onClick={() => setHex(v.colourHex!)} aria-label={v.colour} title={v.colour}
                className="h-4 w-4 rounded-full ring-2 ring-white ring-offset-1 ring-offset-navy-200 transition hover:scale-125" style={{ background: v.colourHex }} />
            ))}
          </div>
        )}
        <div className="flex items-end justify-between pt-1">
          <div>
            <span className="font-display text-lg font-bold text-navy-900">{inr(p.price)}</span>
            {p.mrp && p.mrp > p.price && <span className="ml-2 text-xs text-navy-300 line-through">{inr(p.mrp)}</span>}
          </div>
          {pickable && !out ? (
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => add.mutate({ productId: p._id, sku: first.sku })} disabled={add.isPending} className="btn btn-primary btn-sm" aria-label={`Add ${p.name} to cart`}><ShoppingBag className="h-3.5 w-3.5" />Add</motion.button>
          ) : (
            <Link href={`/products/${p.slug}`} className="btn btn-outline btn-sm">{out ? "Details" : "Choose"}</Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
