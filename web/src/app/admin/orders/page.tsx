"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import type { Order, Meta } from "@/lib/types";
import { inr, date, titleCase } from "@/lib/format";
import { Badge, Spinner } from "@/components/Ui";
import { Modal, PageHead, Table, usePerms } from "@/components/admin/shared";
import Timeline from "@/components/orders/Timeline";
import { useUI } from "@/store/ui";

const STATUSES = ["", "pending_payment", "cod_pending", "paid", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "payment_failed", "returned", "refunded"];

function Detail({ number, onClose }: { number: string; onClose: () => void }) {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { can } = usePerms(); const [note, setNote] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["admin-order", number], queryFn: () => api.get<{ order: Order; allowed: string[] }>(`/admin/orders/${number}`) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-order", number] }); qc.invalidateQueries({ queryKey: ["admin-orders"] }); };
  const move = useMutation({ mutationFn: (status: string) => api.post(`/admin/orders/${number}/status`, { status, note: note || undefined }), onSuccess: () => { toast("Status updated"); setNote(""); refresh(); }, onError: (e) => toast(errorMessage(e), "error") });
  const refund = useMutation({ mutationFn: () => api.post(`/admin/orders/${number}/refund`, { reason: "Admin refund" }), onSuccess: () => { toast("Refund initiated"); refresh(); }, onError: (e) => toast(errorMessage(e), "error") });
  if (isLoading || !data) return <div className="flex justify-center py-10"><Spinner className="h-6 w-6" /></div>;
  const { order: o, allowed } = data; const a = o.shippingAddress;
  return (
    <div className="space-y-6 text-sm">
      <div className="flex flex-wrap items-center gap-2"><Badge status={o.status} /><Badge status={o.paymentStatus === "cod" ? "pending" : o.paymentStatus}>{o.paymentMethod === "cod" ? "COD" : `Payment ${o.paymentStatus}`}</Badge><span className="text-navy-400">{date(o.createdAt, true)}</span></div>
      <div className="grid gap-5 sm:grid-cols-2"><div><p className="label">Customer</p><p className="font-semibold">{a.name}</p><p className="text-navy-500">{o.email}<br />{a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pin}</p></div>
        <div><p className="label">Totals</p><p>Subtotal {inr(o.amounts.subtotal)} {o.amounts.discount ? `· Discount -${inr(o.amounts.discount)}` : ""}</p><p>Shipping {inr(o.amounts.shipping)} {o.amounts.codFee ? `· COD ${inr(o.amounts.codFee)}` : ""}</p><p className="text-lg font-bold">{inr(o.amounts.total)}</p>{o.shipment?.awb && <p className="text-navy-500">{o.shipment.courier} · {o.shipment.awb}</p>}</div></div>
      <ul className="divide-y divide-navy-100 rounded-xl border border-navy-100">{o.items.map((i) => <li key={i.sku} className="flex justify-between gap-3 p-3"><div><p className="font-semibold">{i.name} × {i.qty}</p><p className="text-xs text-navy-400">{i.sku} {i.variantLabel && `· ${i.variantLabel}`}</p>{i.serialNos.length > 0 && <p className="text-xs text-navy-500">Serials: {i.serialNos.join(", ")}</p>}</div><p className="font-semibold">{inr(i.unitPrice * i.qty)}</p></li>)}</ul>
      {can("orders.manage") && allowed.length > 0 && (
        <div className="rounded-xl bg-navy-50 p-4"><p className="label">Move order to</p><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Internal note (optional)" className="field mb-3" /><div className="flex flex-wrap gap-2">{allowed.map((s) => <button key={s} onClick={() => move.mutate(s)} disabled={move.isPending} className={`btn btn-sm ${s === "cancelled" ? "btn-outline !border-red-300 !text-red-600" : "btn-dark"}`}>{titleCase(s)}</button>)}</div></div>
      )}
      {can("orders.manage") && o.paymentStatus === "paid" && <button onClick={() => confirm(`Refund ${inr(o.amounts.total)} to the customer?`) && refund.mutate()} disabled={refund.isPending} className="btn btn-outline btn-sm">{refund.isPending ? <Spinner /> : "Refund full amount"}</button>}
      <Timeline order={o} />
    </div>
  );
}

export default function Page() {
  const [status, setStatus] = useState(""); const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [open, setOpen] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["admin-orders", status, q, page], queryFn: () => api.getWithMeta<Order[]>("/admin/orders", { status, q, page, limit: 15 }), placeholderData: (p) => p });
  const orders = data?.data || []; const meta = data?.meta as Meta | undefined;
  return (
    <div>
      <PageHead title="Orders" sub="Search, fulfil and manage customer orders" />
      <div className="mb-4 flex flex-wrap gap-3"><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search order, email, name, phone" className="field max-w-xs" aria-label="Search orders" /><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="field !w-auto" aria-label="Filter by status">{STATUSES.map((s) => <option key={s} value={s}>{s ? titleCase(s) : "All statuses"}</option>)}</select></div>
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["Order", "Date", "Customer", "Total", "Payment", "Status"]} empty={orders.length ? undefined : "No orders found."}>
          {orders.map((o) => <tr key={o._id} onClick={() => setOpen(o.orderNumber)} className="cursor-pointer hover:bg-navy-50"><td className="font-semibold">{o.orderNumber}</td><td>{date(o.createdAt)}</td><td>{o.shippingAddress.name}<br /><span className="text-xs text-navy-400">{o.email}</span></td><td className="font-semibold">{inr(o.amounts.total)}</td><td>{o.paymentMethod === "cod" ? "COD" : "Online"}</td><td><Badge status={o.status} /></td></tr>)}
        </Table>
      )}
      {meta && meta.pages > 1 && <div className="mt-4 flex items-center justify-between text-sm"><span className="text-navy-500">{meta.total} orders</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-outline btn-sm">Prev</button><span className="px-2 py-2">{page} / {meta.pages}</span><button disabled={page >= meta.pages} onClick={() => setPage(page + 1)} className="btn btn-outline btn-sm">Next</button></div></div>}
      <Modal open={!!open} onClose={() => setOpen(null)} title={`Order ${open}`} wide>{open && <Detail number={open} onClose={() => setOpen(null)} />}</Modal>
    </div>
  );
}
