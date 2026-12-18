"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { api, errorMessage } from "@/lib/api";
import type { Order, Rma } from "@/lib/types";
import { Badge, EmptyState, Select, Spinner, Textarea } from "@/components/Ui";
import { date, titleCase } from "@/lib/format";
import { useUI } from "@/store/ui";

const TYPES = [["change_of_mind", "Change of mind (within 14 days)"], ["wrong_or_damaged", "Wrong or damaged item (within 48 hours)"], ["warranty", "Warranty claim"]];

function Inner() {
  const sp = useSearchParams(); const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { data: orders } = useQuery({ queryKey: ["my-orders", 1, 50], queryFn: () => api.getWithMeta<Order[]>("/orders", { page: 1, limit: 50 }) });
  const { data: rmas, isLoading } = useQuery({ queryKey: ["rmas"], queryFn: () => api.get<Rma[]>("/account/returns") });
  const delivered = (orders?.data || []).filter((o) => o.status === "delivered");
  const [orderNumber, setOrderNumber] = useState(sp.get("order") || ""); const [type, setType] = useState("change_of_mind"); const [sku, setSku] = useState(""); const [reason, setReason] = useState(""); const [err, setErr] = useState(""); const [serial, setSerial] = useState("");
  const order = delivered.find((o) => o.orderNumber === orderNumber);
  const item = order?.items.find((i) => i.sku === sku);

  const m = useMutation({
    mutationFn: () => api.post<Rma>("/account/returns", { orderNumber, type, reason, items: [{ sku, qty: 1, serialNo: type === "warranty" ? serial || item?.serialNos[0] : undefined }] }),
    onSuccess: (r) => { toast(`Request ${r.rmaNumber} submitted`); setReason(""); setErr(""); qc.invalidateQueries({ queryKey: ["rmas"] }); qc.invalidateQueries({ queryKey: ["devices"] }); }, onError: (e) => setErr(errorMessage(e)),
  });

  return (
    <div className="space-y-10">
      <div><h1 className="h-display text-3xl">Returns & claims</h1><p className="mt-1 text-sm text-navy-500">Request a return, replacement or warranty repair. We email a pickup label once approved.</p></div>
      <form onSubmit={(e) => { e.preventDefault(); setErr(""); m.mutate(); }} className="card space-y-4 p-6">
        <h2 className="h-display text-lg">New request</h2>
        {delivered.length === 0 ? <p className="text-sm text-navy-500">Returns are available for delivered orders.</p> : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Order" value={orderNumber} onChange={(e) => { setOrderNumber(e.target.value); setSku(""); }} required><option value="">Select order</option>{delivered.map((o) => <option key={o._id} value={o.orderNumber}>{o.orderNumber} · {date(o.createdAt)}</option>)}</Select>
              <Select label="Item" value={sku} onChange={(e) => setSku(e.target.value)} required><option value="">Select item</option>{order?.items.map((i) => <option key={i.sku} value={i.sku}>{i.name} {i.variantLabel ? `(${i.variantLabel})` : ""}</option>)}</Select>
            </div>
            <Select label="Request type" value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
            {type === "warranty" && item && <Select label="Device serial" value={serial} onChange={(e) => setSerial(e.target.value)}><option value="">{item.serialNos[0] || "No serial found"}</option>{item.serialNos.map((s) => <option key={s}>{s}</option>)}</Select>}
            <Textarea label="What happened?" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the issue in a few sentences" required />
            {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
            <button className="btn btn-primary" disabled={m.isPending || !orderNumber || !sku}>{m.isPending ? <Spinner /> : "Submit request"}</button>
          </>
        )}
      </form>
      <section><h2 className="h-display mb-4 text-xl">Your requests</h2>
        {isLoading ? <Spinner /> : !rmas?.length ? <EmptyState title="No requests yet" /> : <ul className="space-y-4">{rmas.map((r, i) => (
          <motion.li key={r._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-display font-semibold">{r.rmaNumber}</p><p className="text-xs text-navy-500">{titleCase(r.type)} · {date(r.createdAt)}</p></div><Badge status={r.status} /></div>
            <p className="mt-2 text-sm text-navy-600">{r.items.map((x) => `${x.name} × ${x.qty}`).join(", ")}</p>
            {r.adminNote && <p className="mt-2 rounded-lg bg-navy-50 p-3 text-sm">{r.adminNote}</p>}
            {r.resolution && <p className="mt-2 text-sm font-semibold text-emerald-700">Resolution: {titleCase(r.resolution)}</p>}
          </motion.li>))}</ul>}
      </section>
    </div>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
