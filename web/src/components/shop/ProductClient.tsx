"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Minus, Plus, ShoppingBag, Truck, ShieldCheck, RotateCcw, MapPin, Star, BadgeCheck, Info } from "lucide-react";
import { useMemo, useState } from "react";
import type { Product, Review, Meta } from "@/lib/types";
import { api, errorMessage } from "@/lib/api";
import { inr, discountPct, date } from "@/lib/format";
import { useCart, useAuth } from "@/lib/hooks";
import { useUI } from "@/store/ui";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import Stars from "@/components/Stars";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { Spinner, Textarea, Input, Select } from "@/components/Ui";

const TABS = ["Overview", "Specs", "Fit & safety", "In the box", "Warranty", "Reviews"] as const;

function PinCheck() {
  const [pin, setPin] = useState(""); const [res, setRes] = useState<{ serviceable: boolean; etaDays?: number[]; cod?: boolean } | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const check = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setRes(null);
    if (!/^[1-9]\d{5}$/.test(pin)) return setErr("Enter a valid 6 digit PIN code");
    setBusy(true);
    try { setRes(await api.get("/shipping/serviceability", { pin })); } catch (e2) { setErr(errorMessage(e2)); } finally { setBusy(false); }
  };
  return (
    <div className="rounded-2xl bg-navy-50 p-4">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><MapPin className="h-4 w-4 text-brand" />Check delivery</p>
      <form onSubmit={check} className="flex gap-2"><input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="PIN code" aria-label="PIN code" className="field !py-2.5" /><button className="btn btn-dark btn-sm" disabled={busy}>{busy ? <Spinner /> : "Check"}</button></form>
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
      {res && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`mt-2 text-sm ${res.serviceable ? "text-emerald-700" : "text-red-600"}`}>{res.serviceable ? `Delivery in ${res.etaDays?.[0]}–${res.etaDays?.[1]} working days${res.cod ? " · COD available" : ""}` : "Sorry, we do not deliver to this PIN code yet."}</motion.p>}
    </div>
  );
}

function Reviews({ product }: { product: Product }) {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { user } = useAuth();
  const { data } = useQuery({ queryKey: ["reviews", product.slug], queryFn: () => api.getWithMeta<{ reviews: Review[]; distribution: Record<string, number> }>(`/products/${product.slug}/reviews`, { limit: 10 }) });
  const [form, setForm] = useState({ rating: 5, title: "", comment: "", activity: "running", fit: "perfect" }); const [formErr, setFormErr] = useState("");
  const submit = useMutation({ mutationFn: () => api.post<{ message: string }>(`/products/${product.slug}/reviews`, form), onSuccess: (r) => { toast(r.message); setForm({ ...form, title: "", comment: "" }); qc.invalidateQueries({ queryKey: ["reviews", product.slug] }); }, onError: (e) => setFormErr(errorMessage(e)) });
  const dist = data?.data.distribution || {}; const total = (data?.meta as Meta | undefined)?.total || 0;
  return (
    <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
      <div>
        <div className="flex items-end gap-3"><span className="h-display text-5xl">{product.ratingCount ? product.ratingAvg.toFixed(1) : "–"}</span><div className="pb-1"><Stars value={product.ratingAvg} size={16} /><p className="text-xs text-navy-400">{product.ratingCount} verified review{product.ratingCount === 1 ? "" : "s"}</p></div></div>
        <div className="mt-5 space-y-2">{[5, 4, 3, 2, 1].map((s) => <div key={s} className="flex items-center gap-2 text-xs"><span className="w-3">{s}</span><Star className="h-3 w-3 fill-amber-400 text-amber-400" /><div className="h-2 flex-1 overflow-hidden rounded-full bg-navy-100"><motion.div className="h-full bg-amber-400" initial={{ width: 0 }} whileInView={{ width: `${total ? ((dist[s] || 0) / total) * 100 : 0}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></div><span className="w-5 text-right text-navy-400">{dist[s] || 0}</span></div>)}</div>
        <div className="mt-8 rounded-2xl bg-navy-50 p-5">
          <p className="font-display font-semibold">Write a review</p>
          {!user ? <p className="mt-2 text-sm text-navy-500"><Link href="/login" className="font-semibold text-brand">Sign in</Link> to review products you have purchased.</p> : (
            <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); setFormErr(""); submit.mutate(); }}>
              <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} stars`}><Star className={`h-6 w-6 ${n <= form.rating ? "fill-amber-400 text-amber-400" : "text-navy-200"}`} /></button>)}</div>
              <Input placeholder="Title (optional)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Review title" />
              <Textarea placeholder="How do you use them? How is the fit?" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} aria-label="Review" />
              <div className="grid grid-cols-2 gap-2"><Select value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} aria-label="Activity">{["running", "cycling", "gym", "commute", "other"].map((a) => <option key={a}>{a}</option>)}</Select><Select value={form.fit} onChange={(e) => setForm({ ...form, fit: e.target.value })} aria-label="Fit">{["snug", "perfect", "loose"].map((a) => <option key={a}>{a}</option>)}</Select></div>
              {formErr && <p className="text-xs text-red-600">{formErr}</p>}
              <button className="btn btn-primary w-full" disabled={submit.isPending}>{submit.isPending ? <Spinner /> : "Submit review"}</button>
            </form>
          )}
        </div>
      </div>
      <ul className="space-y-5">
        {(data?.data.reviews || []).length === 0 && <li className="text-sm text-navy-500">No reviews yet. Be the first once your order is delivered.</li>}
        {(data?.data.reviews || []).map((r, i) => (
          <motion.li key={r._id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={r.rating} /><span className="text-xs text-navy-400">{date(r.createdAt)}</span></div>
            {r.title && <p className="mt-2 font-display font-semibold">{r.title}</p>}
            <p className="mt-1 text-sm leading-relaxed text-navy-600">{r.comment}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-navy-400"><span className="font-semibold text-navy-700">{r.name}</span>{r.verifiedPurchase && <span className="flex items-center gap-1 text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" />Verified purchase</span>}<span className="chip">{r.activity}</span>{r.fit && <span className="chip">fit: {r.fit}</span>}</div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

export default function ProductClient({ product: p, related }: { product: Product; related: Product[] }) {
  const router = useRouter();
  const { add } = useCart();
  const colours = useMemo(() => Array.from(new Map(p.variants.filter((v) => v.colourHex).map((v) => [v.colour, v])).values()), [p]);
  const sizes = useMemo(() => Array.from(new Set(p.variants.map((v) => v.size).filter(Boolean))) as string[], [p]);
  const [colour, setColour] = useState(p.variants.find((v) => v.available > 0)?.colour || p.variants[0]?.colour);
  const [size, setSize] = useState(p.variants.find((v) => v.available > 0)?.size || p.variants[0]?.size);
  const [qty, setQty] = useState(1); const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const variant = p.variants.find((v) => v.colour === colour && v.size === size) || p.variants.find((v) => v.colour === colour) || p.variants[0];
  const price = p.price + (variant?.priceDelta || 0); const mrp = p.mrp ? p.mrp + (variant?.priceDelta || 0) : undefined;
  const out = !variant || variant.available <= 0; const low = variant && variant.available > 0 && variant.available <= variant.lowStockThreshold;
  const off = discountPct(price, mrp);
  const availFor = (c?: string, s?: string) => p.variants.some((v) => v.colour === c && v.size === s && v.available > 0);

  const addToCart = () => add.mutate({ productId: p._id, sku: variant.sku, qty });
  const buyNow = () => add.mutate({ productId: p._id, sku: variant.sku, qty }, { onSuccess: () => router.push("/checkout") });

  return (
    <div className="container-x py-8 lg:py-12">
      <nav className="mb-6 text-xs text-navy-400" aria-label="Breadcrumb"><Link href="/" className="hover:text-navy-900">Home</Link> / <Link href="/shop" className="hover:text-navy-900">Shop</Link> / <span className="text-navy-700">{p.name}</span></nav>
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-navy-50 via-white to-brand-100/70">
            <AnimatePresence mode="wait">
              <motion.div key={variant?.colourHex} className="absolute inset-0 p-8" initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }}>
                <ProductArt art={p.art} color={variant?.colourHex} animated />
              </motion.div>
            </AnimatePresence>
            {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">{off}% off</span>}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-navy-600">{[[Truck, "Free shipping ₹999+"], [ShieldCheck, `${p.warrantyMonths || 0 ? p.warrantyMonths + "-month warranty" : "Quality checked"}`], [RotateCcw, "14-day returns"]].map(([I, t]: any) => <div key={t} className="rounded-2xl bg-navy-50 p-3"><I className="mx-auto mb-1 h-5 w-5 text-brand" />{t}</div>)}</div>
        </div>

        {/* Buy box */}
        <div>
          <p className="eyebrow">{p.category === "bundles" ? "Kit" : p.category}</p>
          <h1 className="h-display mt-2 text-3xl sm:text-4xl">{p.name}</h1>
          {p.tagline && <p className="mt-2 text-lg text-navy-500">{p.tagline}</p>}
          <div className="mt-3 flex items-center gap-3">{p.ratingCount > 0 ? <button onClick={() => setTab("Reviews")}><Stars value={p.ratingAvg} count={p.ratingCount} /></button> : <span className="text-xs text-navy-400">No reviews yet</span>}</div>
          <div className="mt-5 flex items-end gap-3"><span className="h-display text-4xl">{inr(price)}</span>{mrp && mrp > price && <span className="pb-1 text-navy-300 line-through">{inr(mrp)}</span>}<span className="pb-1 text-xs text-navy-400">incl. GST</span></div>
          <ul className="mt-5 space-y-2">{p.highlights.map((h) => <li key={h} className="flex items-start gap-2 text-sm text-navy-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{h}</li>)}</ul>

          {colours.length > 0 && (
            <div className="mt-7"><p className="label">Colour: <span className="normal-case tracking-normal text-navy-900">{colour}</span></p>
              <div className="flex gap-3">{colours.map((v) => <button key={v.colour} onClick={() => { setColour(v.colour); if (!availFor(v.colour, size)) setSize(p.variants.find((x) => x.colour === v.colour && x.available > 0)?.size || size); }} aria-label={v.colour} aria-pressed={colour === v.colour}
                className={`relative h-10 w-10 rounded-full ring-offset-2 transition ${colour === v.colour ? "ring-2 ring-navy-900" : "ring-1 ring-navy-200 hover:ring-navy-400"}`} style={{ background: v.colourHex }}>{colour === v.colour && <motion.span layoutId="swatch" className="absolute inset-0 rounded-full ring-2 ring-accent" />}</button>)}</div></div>
          )}
          {sizes.length > 1 && (
            <div className="mt-6"><div className="flex items-center justify-between"><p className="label">Size: <span className="normal-case tracking-normal text-navy-900">{size}</span></p><Link href="/fit-finder" className="text-xs font-semibold text-brand">Not sure? Fit finder</Link></div>
              <div className="flex gap-3">{sizes.map((s) => { const ok = availFor(colour, s); return <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${size === s ? "border-navy-900 bg-navy-900 text-white" : "border-navy-200 hover:border-navy-900"} ${!ok ? "opacity-40 line-through" : ""}`}>{s}</button>; })}</div></div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-navy-200"><button aria-label="Decrease" onClick={() => setQty(Math.max(1, qty - 1))} className="p-3"><Minus className="h-4 w-4" /></button><span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span><button aria-label="Increase" onClick={() => setQty(Math.min(10, variant?.available || 1, qty + 1))} className="p-3"><Plus className="h-4 w-4" /></button></div>
            <motion.button whileTap={{ scale: 0.97 }} disabled={out || add.isPending} onClick={addToCart} className="btn btn-primary flex-1 sm:flex-none sm:px-10">{add.isPending ? <Spinner /> : <ShoppingBag className="h-4 w-4" />}{out ? "Out of stock" : "Add to cart"}</motion.button>
            <button disabled={out || add.isPending} onClick={buyNow} className="btn btn-dark">Buy now</button>
          </div>
          <p className={`mt-3 text-sm font-medium ${out ? "text-red-600" : low ? "text-amber-600" : "text-emerald-700"}`}>{out ? "Currently out of stock for this option" : low ? `Only ${variant.available} left. Order soon.` : "In stock · ships within 48 hours"}</p>
          <div className="mt-6"><PinCheck /></div>
          {p.certifications?.length > 0 && <p className="mt-4 flex items-start gap-2 text-xs text-navy-400"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />Compliance: {p.certifications.join(", ")}</p>}
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-16">
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-navy-100" role="tablist">
          {TABS.filter((t) => t !== "Warranty" || p.warrantyMonths > 0).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative shrink-0 px-5 py-3 text-sm font-semibold ${tab === t ? "text-navy-900" : "text-navy-400 hover:text-navy-700"}`}>{t}{tab === t && <motion.span layoutId="tab-underline" className="absolute inset-x-3 -bottom-px h-0.5 bg-accent" />}</button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="py-8">
            {tab === "Overview" && <div className="max-w-3xl space-y-4 text-navy-600">{(p.description || p.shortDescription || "").split("\n\n").map((t, i) => <p key={i} className="leading-relaxed">{t}</p>)}</div>}
            {tab === "Specs" && (p.specs.length ? <div className="grid gap-6 md:grid-cols-2">{p.specs.map((g) => <div key={g.group} className="card p-5"><h3 className="h-display mb-3 text-base">{g.group}</h3><dl className="divide-y divide-navy-50">{g.items.map((i) => <div key={i.label} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-navy-500">{i.label}</dt><dd className="text-right font-medium">{i.value}{i.note && <span className="block text-xs font-normal text-navy-400">{i.note}</span>}</dd></div>)}</dl></div>)}</div> : <p className="text-sm text-navy-500">Specifications are not applicable to this item.</p>)}
            {tab === "Fit & safety" && <div className="grid gap-6 md:grid-cols-2"><div className="card p-5"><h3 className="h-display mb-3 text-base">Fit notes</h3><ul className="space-y-2 text-sm text-navy-600">{(p.fitNotes.length ? p.fitNotes : ["See the Fit Finder for guidance."]).map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{f}</li>)}</ul><Link href="/fit-finder" className="btn btn-outline btn-sm mt-4">Open fit finder</Link></div><div className="card bg-accent-100/50 p-5"><h3 className="h-display mb-3 text-base">Use them safely</h3><ul className="space-y-2 text-sm text-navy-700"><li>Open-ear audio helps you stay aware, but it does not replace paying attention.</li><li>Keep volume at a level where you can still hear traffic and warnings.</li><li>Follow local laws about headphone use on roads and while cycling.</li></ul></div></div>}
            {tab === "In the box" && <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">{(p.inTheBox.length ? p.inTheBox : ["1 × " + p.name]).map((b) => <li key={b} className="card flex items-center gap-3 p-4 text-sm"><Check className="h-4 w-4 text-emerald-600" />{b}</li>)}</ul>}
            {tab === "Warranty" && <div className="max-w-2xl space-y-3 text-sm leading-relaxed text-navy-600"><p><b>{p.warrantyMonths}-month limited warranty</b> from the delivery date against manufacturing defects.</p><p>Register the serial number from <Link href="/account/devices" className="font-semibold text-brand">My Devices</Link> after delivery. To make a claim, open <Link href="/support" className="font-semibold text-brand">Support</Link>. Physical damage and liquid damage beyond the stated protection rating are not covered.</p><Link href="/policies/returns-refund-warranty" className="font-semibold text-brand">Read the full policy</Link></div>}
            {tab === "Reviews" && <Reviews product={p} />}
          </motion.div>
        </AnimatePresence>
      </section>

      {related.length > 0 && (
        <section className="mt-12"><Reveal><h2 className="h-display text-2xl">Complete your setup</h2></Reveal>
          <Stagger className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((r, i) => <StaggerItem key={r._id}><ProductCard p={r} index={i} /></StaggerItem>)}</Stagger></section>
      )}

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-navy-100 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div><p className="font-display text-lg font-bold leading-none">{inr(price)}</p><p className="text-[11px] text-navy-400">{colour} {size ? `· ${size}` : ""}</p></div>
        <button disabled={out || add.isPending} onClick={addToCart} className="btn btn-primary flex-1">{out ? "Out of stock" : "Add to cart"}</button>
      </div>
    </div>
  );
}
