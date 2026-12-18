"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Input, Spinner, Badge } from "@/components/Ui";
import Timeline from "./Timeline";
import { inr } from "@/lib/format";

export default function TrackClient() {
  const sp = useSearchParams();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: { orderNumber: sp.get("order") || "", email: "" } });
  const [order, setOrder] = useState<Order | null>(null); const [err, setErr] = useState("");
  const onSubmit = async (v: { orderNumber: string; email: string }) => { setErr(""); setOrder(null); try { setOrder((await api.post<{ order: Order }>("/orders/track", v)).order); } catch (e) { setErr(errorMessage(e)); } };
  return (
    <div className="container-x max-w-3xl py-14">
      <p className="eyebrow">Track</p><h1 className="h-display mt-1 text-4xl">Where is my order?</h1><p className="mt-2 text-navy-500">Enter your order number and the email used at checkout.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="card mt-8 grid gap-4 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><Input label="Order number" placeholder="OS-20261201-0001" {...register("orderNumber", { required: true })} /><Input label="Email" type="email" {...register("email", { required: true })} /><button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Track"}</button></form>
      {err && <p className="mt-4 text-sm text-red-600" role="alert">{err}</p>}
      {order && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card mt-8 p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><p className="font-display text-xl font-bold">{order.orderNumber}</p><p className="text-sm text-navy-500">{inr(order.amounts.total)} · {order.items.length} item(s)</p></div><Badge status={order.status} /></div><Timeline order={order} />{order.shipment?.awb && <p className="mt-4 text-sm text-navy-600">Courier: <b>{order.shipment.courier}</b> · AWB <b>{order.shipment.awb}</b></p>}</motion.div>}
    </div>
  );
}
