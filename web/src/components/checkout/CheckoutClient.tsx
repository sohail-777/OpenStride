"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { CreditCard, Banknote, Lock, CheckCircle2, XCircle, MapPin } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { useAuth, useCart } from "@/lib/hooks";
import { inr, INDIAN_STATES } from "@/lib/format";
import type { Address, CartView, Order } from "@/lib/types";
import { Input, Select, Spinner, EmptyState } from "@/components/Ui";
import ProductArt from "@/components/ProductArt";
import { CouponBox } from "@/components/CartDrawer";
import { useUI } from "@/store/ui";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  name: z.string().trim().min(2, "Enter your full name"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number"),
  line1: z.string().trim().min(2, "Enter house / building"),
  line2: z.string().trim().min(2, "Enter street / area"),
  city: z.string().trim().min(2, "Enter your city"),
  state: z.string().min(2, "Select your state"),
  pin: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6 digit PIN code"),
  saveAddress: z.boolean().optional(),
});
type F = z.infer<typeof schema>;
type Pay = { gatewayOrderId: string; amount: number; keyId: string; simulated: boolean; orderNumber: string };
declare global { interface Window { Razorpay?: any } }

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => resolve(true); s.onerror = () => resolve(false); document.body.appendChild(s);
  });
}

export default function CheckoutClient() {
  const router = useRouter(); const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { user } = useAuth(); const { cart, loading } = useCart();
  const [method, setMethod] = useState<"online" | "cod">("online");
  const [quote, setQuote] = useState<CartView | null>(null);
  const [svc, setSvc] = useState<{ serviceable: boolean; etaDays?: number[]; cod?: boolean } | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [sim, setSim] = useState<{ pay: Pay; order: Order } | null>(null);
  const key = useRef(crypto.randomUUID());

  const { register, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { saveAddress: true } });
  const pin = watch("pin");

  useEffect(() => { if (user) { reset({ email: user.email, name: user.name, phone: user.phone || "", saveAddress: true, ...(user.addresses.find((a) => a.isDefault) ? pickAddr(user.addresses.find((a) => a.isDefault)!) : {}) } as any); } }, [user, reset]);
  useEffect(() => { api.post<CartView>("/checkout/quote", { paymentMethod: method }).then(setQuote).catch(() => setQuote(null)); }, [method, cart?.totals.total, cart?.coupon?.code]);
  useEffect(() => { if (/^[1-9]\d{5}$/.test(pin || "")) { api.get<any>("/shipping/serviceability", { pin }).then((r) => { setSvc(r); if (r.cod === false && method === "cod") setMethod("online"); }).catch(() => setSvc(null)); } else setSvc(null); /* eslint-disable-next-line */ }, [pin]);

  function pickAddr(a: Address) { return { name: a.name, phone: a.phone, line1: a.line1, line2: a.line2 || "", city: a.city, state: a.state, pin: a.pin }; }
  const view = quote || cart;
  const success = (o: Order) => { qc.invalidateQueries({ queryKey: ["cart"] }); router.push(`/order/${o.orderNumber}?email=${encodeURIComponent(o.email)}&placed=1`); };

  const payOnline = async (order: Order) => {
    const pay = await api.post<Pay>("/payments/create", { orderNumber: order.orderNumber });
    if (pay.simulated) { setSim({ pay, order }); return; }
    if (!(await loadRazorpay())) throw new Error("Could not load the payment window. Check your connection and retry.");
    const rzp = new window.Razorpay({
      key: pay.keyId, amount: pay.amount, currency: "INR", order_id: pay.gatewayOrderId, name: "OpenStride", description: `Order ${order.orderNumber}`, prefill: { name: order.shippingAddress.name, email: order.email, contact: order.shippingAddress.phone }, theme: { color: "#FF6B2C" },
      handler: async (r: any) => { try { await api.post("/payments/verify", r); success(order); } catch (e) { toast(errorMessage(e), "error"); router.push(`/order/${order.orderNumber}?email=${encodeURIComponent(order.email)}`); } },
      modal: { ondismiss: () => { toast("Payment not completed. You can retry from your order page.", "info"); router.push(`/order/${order.orderNumber}?email=${encodeURIComponent(order.email)}`); } },
    });
    rzp.open();
  };

  const onSubmit = async (v: F) => {
    setErr("");
    if (svc && !svc.serviceable) return setErr("Sorry, we do not deliver to this PIN code yet.");
    setBusy(true);
    try {
      const { order } = await api.post<{ order: Order }>("/orders", { email: v.email, paymentMethod: method, idempotencyKey: key.current, saveAddress: v.saveAddress, address: { name: v.name, phone: v.phone, line1: v.line1, line2: v.line2, city: v.city, state: v.state, pin: v.pin } });
      if (method === "cod") return success(order);
      await payOnline(order);
    } catch (e) { setErr(errorMessage(e)); } finally { setBusy(false); }
  };

  const simulate = async (outcome: "success" | "failure") => {
    if (!sim) return; setBusy(true);
    try {
      await api.post("/payments/simulate", { orderNumber: sim.order.orderNumber, outcome });
      if (outcome === "success") success(sim.order); else { toast("Payment failed (simulated). You can retry from the order page.", "error"); router.push(`/order/${sim.order.orderNumber}?email=${encodeURIComponent(sim.order.email)}`); }
    } catch (e) { setErr(errorMessage(e)); } finally { setBusy(false); setSim(null); }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  if (!cart || !cart.lines.length) return <div className="container-x py-16"><EmptyState title="Nothing to check out" text="Your cart is empty." action={<Link href="/shop" className="btn btn-primary">Shop now</Link>} /></div>;

  return (
    <div className="container-x py-10">
      <div className="mb-8 flex items-center justify-between"><h1 className="h-display text-3xl">Checkout</h1><span className="flex items-center gap-1.5 text-xs text-navy-500"><Lock className="h-3.5 w-3.5" />Secure checkout</span></div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {!user && <p className="rounded-xl bg-navy-50 p-3 text-sm">Have an account? <Link href="/login?next=/checkout" className="font-semibold text-brand">Sign in</Link> for faster checkout, or continue as a guest.</p>}
          {user && user.addresses.length > 0 && (
            <section><h2 className="h-display mb-3 text-lg">Saved addresses</h2><div className="flex gap-3 overflow-x-auto pb-1">{user.addresses.map((a) => <button type="button" key={a._id} onClick={() => reset({ ...watch(), ...pickAddr(a) })} className="card min-w-52 shrink-0 p-4 text-left text-sm transition hover:border-accent"><p className="flex items-center gap-1 font-semibold"><MapPin className="h-3.5 w-3.5" />{a.label}</p><p className="mt-1 text-navy-500">{a.line1}, {a.city} {a.pin}</p></button>)}</div></section>
          )}
          <section className="card space-y-4 p-6"><h2 className="h-display text-lg">1. Contact</h2><div className="grid gap-4 sm:grid-cols-2"><Input label="Email" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} /><Input label="Mobile number" inputMode="numeric" maxLength={10} autoComplete="tel-national" {...register("phone")} error={errors.phone?.message} hint="10 digit Indian mobile" /></div></section>
          <section className="card space-y-4 p-6"><h2 className="h-display text-lg">2. Shipping address</h2>
            <Input label="Full name" autoComplete="name" {...register("name")} error={errors.name?.message} />
            <div className="grid gap-4 sm:grid-cols-2"><Input label="House / building" autoComplete="address-line1" {...register("line1")} error={errors.line1?.message} /><Input label="Street / area" autoComplete="address-line2" {...register("line2")} error={errors.line2?.message} /></div>
            <div className="grid gap-4 sm:grid-cols-3"><Input label="City" autoComplete="address-level2" {...register("city")} error={errors.city?.message} /><Select label="State" autoComplete="address-level1" {...register("state")} error={errors.state?.message}><option value="">Select</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select><Input label="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" {...register("pin")} error={errors.pin?.message} /></div>
            <AnimatePresence>{svc && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className={`text-sm font-medium ${svc.serviceable ? "text-emerald-700" : "text-red-600"}`}>{svc.serviceable ? `✓ Delivery in ${svc.etaDays?.[0]}–${svc.etaDays?.[1]} working days` : "✕ We do not deliver to this PIN code yet"}</motion.p>}</AnimatePresence>
            {user && <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("saveAddress")} className="h-4 w-4 accent-[#FF6B2C]" />Save this address to my account</label>}
          </section>
          <section className="card space-y-3 p-6"><h2 className="h-display text-lg">3. Payment</h2>
            {([["online", "Pay online", "UPI, cards, netbanking, wallets", CreditCard], ["cod", "Cash on delivery", `Up to ₹15,000 · ${inr(4900)} fee`, Banknote]] as const).map(([v, t, d, I]) => {
              const disabled = v === "cod" && svc?.cod === false;
              return (
                <label key={v} className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${method === v ? "border-accent bg-accent-100/40" : "border-navy-200"} ${disabled ? "cursor-not-allowed opacity-40" : ""}`}>
                  <input type="radio" name="method" checked={method === v} disabled={disabled} onChange={() => setMethod(v)} className="accent-[#FF6B2C]" /><I className="h-5 w-5 text-brand" /><span><span className="block text-sm font-semibold">{t}</span><span className="text-xs text-navy-500">{d}{disabled ? " (not available for this PIN)" : ""}</span></span>
                </label>
              );
            })}
          </section>
        </div>

        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-24">
          <h2 className="h-display text-lg">Order summary</h2>
          <ul className="space-y-3">{cart.lines.map((l) => <li key={l.itemId} className="flex gap-3"><div className="h-14 w-14 shrink-0 rounded-lg bg-navy-50"><ProductArt art={l.art} color={l.colourHex} className="p-1" /></div><div className="flex-1 text-sm"><p className="font-semibold leading-tight">{l.name}</p><p className="text-xs text-navy-400">{l.variantLabel} × {l.qty}</p></div><p className="text-sm font-semibold">{inr(l.unitPrice * l.qty)}</p></li>)}</ul>
          <CouponBox />
          {view && (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-navy-500">Subtotal</dt><dd>{inr(view.totals.subtotal)}</dd></div>
              {view.totals.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>-{inr(view.totals.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-navy-500">Shipping</dt><dd>{view.totals.shipping ? inr(view.totals.shipping) : <b className="text-emerald-700">Free</b>}</dd></div>
              {view.totals.codFee > 0 && <div className="flex justify-between"><dt className="text-navy-500">COD fee</dt><dd>{inr(view.totals.codFee)}</dd></div>}
              <div className="flex justify-between border-t border-navy-100 pt-3 text-lg font-bold"><dt>Total</dt><dd>{inr(view.totals.total)}</dd></div>
              <p className="text-right text-xs text-navy-400">Includes {inr(view.totals.taxIncluded)} GST</p>
            </dl>
          )}
          {cart.issues.map((i) => <p key={i.sku} className="rounded-lg bg-red-50 p-2 text-xs text-red-700">{i.message}</p>)}
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
          <button className="btn btn-primary w-full" disabled={busy || cart.issues.length > 0}>{busy ? <Spinner /> : <Lock className="h-4 w-4" />}{method === "cod" ? "Place order" : `Pay ${view ? inr(view.totals.total) : ""}`}</button>
          <p className="text-center text-xs text-navy-400">By placing your order you agree to our <Link href="/policies/terms-and-conditions" className="underline">Terms</Link> and <Link href="/policies/privacy-policy" className="underline">Privacy Policy</Link>.</p>
        </aside>
      </form>

      {/* Simulated gateway (shown only when no live payment gateway is configured) */}
      <AnimatePresence>
        {sim && (
          <motion.div className="fixed inset-0 z-[120] grid place-items-center bg-navy-950/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }} className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl">
              <p className="eyebrow">Test mode</p><h3 className="h-display mt-1 text-2xl">Simulated payment</h3>
              <p className="mt-2 text-sm text-navy-500">No live gateway is configured, so no real money moves. Choose an outcome to continue.</p>
              <p className="mt-4 font-display text-3xl font-bold">{inr(sim.pay.amount)}</p>
              <div className="mt-6 grid gap-3">
                <button onClick={() => simulate("success")} disabled={busy} className="btn btn-primary"><CheckCircle2 className="h-4 w-4" />Pay successfully</button>
                <button onClick={() => simulate("failure")} disabled={busy} className="btn btn-outline"><XCircle className="h-4 w-4" />Simulate failure</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
