"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, Truck, Tag } from "lucide-react";
import { useUI } from "@/store/ui";
import { useCart } from "@/lib/hooks";
import { inr } from "@/lib/format";
import ProductArt from "./ProductArt";
import { useEffect, useState } from "react";
import { Spinner } from "./Ui";

const FREE = 99900;

export function CouponBox() {
  const { cart, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  if (cart?.coupon) {
    return (
      <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        <span className="flex items-center gap-2"><Tag className="h-4 w-4" /><b>{cart.coupon.code}</b> applied</span>
        <button onClick={() => removeCoupon.mutate()} className="text-xs font-semibold underline">Remove</button>
      </div>
    );
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) applyCoupon.mutate(code.trim(), { onSuccess: () => setCode("") }); }} className="flex gap-2">
      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="field !py-2.5" aria-label="Coupon code" />
      <button className="btn btn-dark btn-sm" disabled={applyCoupon.isPending}>{applyCoupon.isPending ? <Spinner /> : "Apply"}</button>
    </form>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { cart, update, remove } = useCart();
  if (!cart) return null;
  return (
    <ul className="divide-y divide-navy-100">
      <AnimatePresence initial={false}>
        {cart.lines.map((l) => (
          <motion.li key={l.itemId} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0, x: 60 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="flex gap-4 py-4">
              <Link href={`/products/${l.slug}`} className={`shrink-0 rounded-xl bg-gradient-to-br from-navy-50 to-brand-100/60 ${compact ? "h-20 w-20" : "h-24 w-24"}`}><ProductArt art={l.art} color={l.colourHex} className="p-2" /></Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <div>
                    <Link href={`/products/${l.slug}`} className="font-display text-sm font-semibold leading-tight hover:text-brand">{l.name}</Link>
                    {l.variantLabel && <p className="text-xs text-navy-400">{l.variantLabel}</p>}
                  </div>
                  <p className="text-sm font-bold">{inr(l.unitPrice * l.qty)}</p>
                </div>
                {l.available < l.qty && <p className="mt-1 text-xs font-medium text-red-600">{l.available === 0 ? "Out of stock" : `Only ${l.available} left`}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-navy-200">
                    <button aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => update.mutate({ itemId: l.itemId, qty: l.qty - 1 })} className="p-2 disabled:opacity-30"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{l.qty}</span>
                    <button aria-label="Increase quantity" disabled={l.qty >= Math.min(10, l.available)} onClick={() => update.mutate({ itemId: l.itemId, qty: l.qty + 1 })} className="p-2 disabled:opacity-30"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => remove.mutate(l.itemId)} className="flex items-center gap-1 text-xs text-navy-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" />Remove</button>
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function Totals({ showTax = true }: { showTax?: boolean }) {
  const { cart } = useCart();
  if (!cart) return null;
  const t = cart.totals;
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt className="text-navy-500">Subtotal</dt><dd>{inr(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>-{inr(t.discount)}</dd></div>}
      <div className="flex justify-between"><dt className="text-navy-500">Shipping</dt><dd>{t.shipping === 0 ? <span className="font-semibold text-emerald-700">Free</span> : inr(t.shipping)}</dd></div>
      {t.codFee > 0 && <div className="flex justify-between"><dt className="text-navy-500">COD fee</dt><dd>{inr(t.codFee)}</dd></div>}
      <div className="flex justify-between border-t border-navy-100 pt-3 text-base font-bold"><dt>Total</dt><dd>{inr(t.total)}</dd></div>
      {showTax && <p className="text-right text-xs text-navy-400">Includes {inr(t.taxIncluded)} GST</p>}
    </dl>
  );
}

export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useUI();
  const { cart, loading } = useCart();
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [cartOpen, setCartOpen]);

  const subtotal = cart?.totals.subtotal || 0;
  const remaining = Math.max(0, FREE - (subtotal - (cart?.totals.discount || 0)));
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div key="bg" className="fixed inset-0 z-[70] bg-navy-950/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
          <motion.aside key="panel" role="dialog" aria-modal="true" aria-label="Shopping cart" className="fixed right-0 top-0 z-[80] flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 36 }}>
            <header className="flex items-center justify-between border-b border-navy-100 px-5 py-4">
              <h2 className="h-display flex items-center gap-2 text-lg"><ShoppingBag className="h-5 w-5" />Your cart {cart && cart.count > 0 && <span className="chip">{cart.count}</span>}</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="rounded-full p-2 hover:bg-navy-100"><X className="h-5 w-5" /></button>
            </header>
            {loading ? <div className="flex flex-1 items-center justify-center"><Spinner className="h-6 w-6" /></div> : !cart || cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="h-32 w-32"><ProductArt art="headphones" color="#C3D0E6" /></motion.div>
                <p className="font-display text-lg font-semibold">Your cart is empty</p>
                <p className="text-sm text-navy-500">Find the open-ear pair that fits your run or ride.</p>
                <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary">Start shopping</Link>
              </div>
            ) : (
              <>
                <div className="px-5 pt-4">
                  <div className="rounded-xl bg-navy-50 p-3 text-xs text-navy-600">
                    <div className="mb-2 flex items-center gap-2"><Truck className="h-4 w-4 text-brand" />{remaining > 0 ? <span>Add <b>{inr(remaining)}</b> more for <b>free shipping</b></span> : <span className="font-semibold text-emerald-700">You unlocked free shipping!</span>}</div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-navy-100"><motion.div className="h-full rounded-full bg-accent" initial={false} animate={{ width: `${Math.min(100, (subtotal / FREE) * 100)}%` }} transition={{ duration: 0.6 }} /></div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto px-5"><CartLines compact /></div>
                <footer className="space-y-4 border-t border-navy-100 bg-white px-5 py-4">
                  <CouponBox />
                  {cart.couponError && <p className="text-xs text-red-600">{cart.couponError}</p>}
                  <Totals showTax={false} />
                  {cart.issues.length > 0 && <p className="text-xs text-red-600">{cart.issues[0].message}</p>}
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/cart" onClick={() => setCartOpen(false)} className="btn btn-outline">View cart</Link>
                    <Link href="/checkout" onClick={() => setCartOpen(false)} className={`btn btn-primary ${cart.issues.length ? "pointer-events-none opacity-50" : ""}`}>Checkout</Link>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
