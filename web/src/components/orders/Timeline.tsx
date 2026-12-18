"use client";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { Order } from "@/lib/types";
import { date, titleCase } from "@/lib/format";

const FLOW = ["placed", "paid", "processing", "packed", "shipped", "out_for_delivery", "delivered"];
const rank = (s: string) => ({ pending_payment: 0, cod_pending: 0, payment_failed: 0, paid: 1, processing: 2, packed: 3, shipped: 4, out_for_delivery: 5, delivered: 6 } as Record<string, number>)[s] ?? -1;

export default function Timeline({ order }: { order: Order }) {
  const bad = ["cancelled", "payment_failed", "returned", "refunded"].includes(order.status);
  const current = rank(order.status);
  const steps = order.paymentMethod === "cod" ? FLOW.filter((s) => s !== "paid") : FLOW;
  return (
    <div>
      <ol className="grid gap-4 sm:grid-cols-7" aria-label="Order progress">
        {steps.map((s, i) => {
          const idx = s === "placed" ? 0 : rank(s);
          const done = !bad && idx <= current || (bad && s === "placed");
          return (
            <li key={s} className="relative flex items-center gap-3 sm:flex-col sm:text-center">
              <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ delay: i * 0.07 }} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-emerald-500 text-white" : "bg-navy-100 text-navy-400"}`}>{done ? <Check className="h-4 w-4" /> : i + 1}</motion.span>
              <span className={`text-xs font-medium ${done ? "text-navy-900" : "text-navy-400"}`}>{titleCase(s)}</span>
            </li>
          );
        })}
      </ol>
      {bad && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">This order is {titleCase(order.status).toLowerCase()}.</p>}
      <ul className="mt-6 space-y-3 border-t border-navy-100 pt-5">
        {[...order.timeline].reverse().map((t, i) => <li key={i} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" /><div><p className="font-semibold">{titleCase(t.status)}</p><p className="text-xs text-navy-400">{date(t.at, true)}{t.note ? ` · ${t.note}` : ""}</p></div></li>)}
      </ul>
    </div>
  );
}
