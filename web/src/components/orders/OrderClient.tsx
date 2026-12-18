"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CheckCircle2, Truck, Download } from "lucide-react";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { inr, date } from "@/lib/format";
import { Badge, Spinner } from "@/components/Ui";
import ProductArt from "@/components/ProductArt";
import Timeline from "./Timeline";
import { useUI } from "@/store/ui";
import { useAuth } from "@/lib/hooks";

export default function OrderClient({ orderNumber }: { orderNumber: string }) {
  const sp = useSearchParams(); const email = sp.get("email") || ""; const placed = sp.get("placed") === "1";
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { user } = useAuth();
  const [simOpen, setSimOpen] = useState(false);
  const { data, isLoading, error } = useQuery({ queryKey: ["order", orderNumber, email], queryFn: () => api.get<{ order: Order }>(`/orders/${orderNumber}`, { email }), retry: false });
  const order = data?.order;
  const refresh = () => qc.invalidateQueries({ queryKey: ["order", orderNumber, email] });

  const cancel = useMutation({ mutationFn: () => api.post(`/orders/${orderNumber}/cancel`, { email }), onSuccess: () => { toast("Order cancelled"); refresh(); }, onError: (e) => toast(errorMessage(e), "error") });
  const pay = useMutation({ mutationFn: () => api.post<{ simulated: boolean }>("/payments/create", { orderNumber }), onSuccess: (p) => { if (p.simulated) setSimOpen(true); else toast("Please use the checkout page to complete payment with the live gateway.", "info"); }, onError: (e) => toast(errorMessage(e), "error") });
  const sim = useMutation({ mutationFn: (outcome: "success" | "failure") => api.post("/payments/simulate", { orderNumber, outcome }), onSuccess: () => { setSimOpen(false); refresh(); }, onError: (e) => toast(errorMessage(e), "error") });

  if (isLoading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  if (error || !order) return <div className="container-x py-20 text-center"><h1 className="h-display text-3xl">Order not found</h1><p className="mt-2 text-navy-500">{errorMessage(error)}</p><div className="mt-6 flex justify-center gap-3"><Link href="/track" className="btn btn-primary">Track an order</Link><Link href="/login" className="btn btn-outline">Sign in</Link></div></div>;

  const cancellable = ["pending_payment", "payment_failed", "cod_pending", "paid", "processing"].includes(order.status);
  const needsPay = order.paymentMethod === "online" && ["pending_payment", "payment_failed"].includes(order.status);
  const a = order.shippingAddress;

  return (
    <div className="container-x max-w-5xl py-10">
      {placed && order.status !== "payment_failed" && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-700 p-8 text-white">
          {[...Array(14)].map((_, i) => <motion.span key={i} className="absolute h-2 w-2 rounded-full bg-white/70" style={{ left: `${(i * 7 + 5) % 100}%`, top: "-4px" }} animate={{ y: [0, 160], opacity: [1, 0] }} transition={{ duration: 1.8, delay: i * 0.08, repeat: 1 }} />)}
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}><CheckCircle2 className="h-12 w-12" /></motion.div>
          <h1 className="h-display mt-3 text-3xl !text-white">Thank you! Your order is confirmed.</h1><p className="mt-1 text-emerald-50">We sent a confirmation to {order.email}.</p>
        </motion.div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="eyebrow">Order</p><h2 className="h-display text-3xl">{order.orderNumber}</h2><p className="text-sm text-navy-500">Placed {date(order.createdAt, true)}</p></div>
        <div className="flex gap-2"><Badge status={order.status} /><Badge status={order.paymentStatus === "cod" ? "pending" : order.paymentStatus}>{order.paymentMethod === "cod" ? "COD" : `Payment ${order.paymentStatus}`}</Badge></div>
      </div>

      {needsPay && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-medium text-amber-900">Payment is pending for this order. Complete it to confirm your items.</p><button onClick={() => pay.mutate()} disabled={pay.isPending} className="btn btn-primary btn-sm">{pay.isPending ? <Spinner /> : "Pay now"}</button></div>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          <section className="card p-6"><h3 className="h-display mb-5 text-lg">Progress</h3><Timeline order={order} />
            {order.shipment?.awb && <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-navy-50 p-4 text-sm"><Truck className="h-5 w-5 text-brand" /><div><p className="font-semibold">{order.shipment.courier} · AWB {order.shipment.awb}</p>{order.shipment.eta && <p className="text-xs text-navy-500">Expected by {date(order.shipment.eta)}</p>}</div></div>}</section>
          <section className="card p-6"><h3 className="h-display mb-4 text-lg">Items</h3>
            <ul className="divide-y divide-navy-100">{order.items.map((i) => <li key={i.sku} className="flex gap-4 py-4"><div className="h-16 w-16 shrink-0 rounded-xl bg-navy-50"><ProductArt art={i.art} color={i.colourHex} className="p-1.5" /></div><div className="flex-1 text-sm"><p className="font-semibold">{i.name}</p><p className="text-xs text-navy-400">{i.variantLabel} × {i.qty}</p>{i.serialNos.length > 0 && <p className="mt-1 text-xs text-navy-500">Serial: {i.serialNos.join(", ")}</p>}</div><p className="text-sm font-semibold">{inr(i.unitPrice * i.qty)}</p></li>)}</ul></section>
        </div>
        <aside className="space-y-6">
          <section className="card p-6 text-sm"><h3 className="h-display mb-3 text-lg">Summary</h3>
            <dl className="space-y-2"><div className="flex justify-between"><dt className="text-navy-500">Subtotal</dt><dd>{inr(order.amounts.subtotal)}</dd></div>{order.amounts.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount {order.coupon?.code && `(${order.coupon.code})`}</dt><dd>-{inr(order.amounts.discount)}</dd></div>}<div className="flex justify-between"><dt className="text-navy-500">Shipping</dt><dd>{order.amounts.shipping ? inr(order.amounts.shipping) : "Free"}</dd></div>{order.amounts.codFee > 0 && <div className="flex justify-between"><dt className="text-navy-500">COD fee</dt><dd>{inr(order.amounts.codFee)}</dd></div>}<div className="flex justify-between border-t border-navy-100 pt-3 text-base font-bold"><dt>Total</dt><dd>{inr(order.amounts.total)}</dd></div><p className="text-right text-xs text-navy-400">Incl. {inr(order.amounts.taxIncluded)} GST</p></dl>
            <button onClick={() => window.print()} className="btn btn-outline btn-sm mt-4 w-full print:hidden"><Download className="h-3.5 w-3.5" />Print invoice</button></section>
          <section className="card p-6 text-sm"><h3 className="h-display mb-3 text-lg">Delivery address</h3><p className="font-semibold">{a.name}</p><p className="text-navy-500">{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.pin}<br />{a.phone}</p></section>
          <div className="flex flex-col gap-2 print:hidden">
            {cancellable && <button onClick={() => confirm("Cancel this order?") && cancel.mutate()} className="btn btn-outline" disabled={cancel.isPending}>{cancel.isPending ? <Spinner /> : "Cancel order"}</button>}
            {order.status === "delivered" && user && <Link href={`/account/returns?order=${order.orderNumber}`} className="btn btn-dark">Return or warranty claim</Link>}
            {order.status === "delivered" && <Link href="/account/devices" className="btn btn-outline">Register warranty</Link>}
            <Link href="/support" className="text-center text-sm font-semibold text-brand">Need help?</Link>
          </div>
        </aside>
      </div>
      {simOpen && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-navy-950/70 p-4"><div className="w-full max-w-sm rounded-3xl bg-white p-7 text-center"><p className="eyebrow">Test mode</p><h3 className="h-display mt-1 text-2xl">Simulated payment</h3><p className="mt-4 font-display text-3xl font-bold">{inr(order.amounts.total)}</p><div className="mt-6 grid gap-3"><button className="btn btn-primary" onClick={() => sim.mutate("success")} disabled={sim.isPending}>Pay successfully</button><button className="btn btn-outline" onClick={() => sim.mutate("failure")} disabled={sim.isPending}>Simulate failure</button><button className="text-xs text-navy-400" onClick={() => setSimOpen(false)}>Close</button></div></div></div>
      )}
    </div>
  );
}
