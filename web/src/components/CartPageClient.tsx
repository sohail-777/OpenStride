"use client";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/lib/hooks";
import { CartLines, CouponBox, Totals } from "@/components/CartDrawer";
import { EmptyState, Spinner } from "@/components/Ui";
import { Reveal } from "@/components/Motion";

export default function CartPageClient() {
  const { cart, loading } = useCart();
  if (loading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  if (!cart || !cart.lines.length) return <div className="container-x py-16"><EmptyState title="Your cart is empty" text="Add a pair of open-ear headphones to get started." action={<Link href="/shop" className="btn btn-primary">Shop now</Link>} /></div>;
  return (
    <div className="container-x py-12">
      <h1 className="h-display text-4xl">Your cart <span className="text-lg text-navy-400">({cart.count})</span></h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="card px-6"><CartLines /></div>
        <Reveal><aside className="card sticky top-24 space-y-5 p-6">
          <h2 className="h-display text-lg">Order summary</h2>
          <CouponBox />{cart.couponError && <p className="text-xs text-red-600">{cart.couponError}</p>}
          <Totals />
          {cart.issues.map((i) => <p key={i.sku} className="rounded-lg bg-red-50 p-2 text-xs text-red-700">{i.message}</p>)}
          <Link href="/checkout" className={`btn btn-primary w-full ${cart.issues.length ? "pointer-events-none opacity-50" : ""}`}>Checkout <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/shop" className="block text-center text-sm font-semibold text-brand">Continue shopping</Link>
          <ul className="space-y-2 border-t border-navy-100 pt-4 text-xs text-navy-500"><li className="flex gap-2"><Truck className="h-4 w-4 text-brand" />Free shipping above ₹999</li><li className="flex gap-2"><ShieldCheck className="h-4 w-4 text-brand" />Secure payments · 14-day returns</li></ul>
        </aside></Reveal>
      </div>
    </div>
  );
}
