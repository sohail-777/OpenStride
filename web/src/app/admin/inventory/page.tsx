"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Badge, Input, Spinner } from "@/components/Ui";
import { Modal, PageHead, Table, usePerms } from "@/components/admin/shared";
import { useUI } from "@/store/ui";

type Row = { productId: string; product: string; category: string; sku: string; variant: string; stock: number; reserved: number; available: number; threshold: number; low: boolean };

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { can } = usePerms();
  const { data, isLoading } = useQuery({ queryKey: ["admin-inv"], queryFn: () => api.get<Row[]>("/admin/inventory") });
  const [row, setRow] = useState<Row | null>(null); const [delta, setDelta] = useState(0); const [reason, setReason] = useState(""); const [onlyLow, setOnlyLow] = useState(false);
  const m = useMutation({ mutationFn: () => api.patch(`/admin/inventory/${row!.productId}`, { sku: row!.sku, delta, reason }), onSuccess: () => { toast("Stock adjusted"); setRow(null); setDelta(0); setReason(""); qc.invalidateQueries({ queryKey: ["admin-inv"] }); }, onError: (e) => toast(errorMessage(e), "error") });
  const rows = (data || []).filter((r) => !onlyLow || r.low);
  return (
    <div>
      <PageHead title="Inventory" sub="Stock on hand, reserved by open orders and available to sell" action={<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} className="accent-[#FF6B2C]" />Low stock only</label>} />
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["Product", "SKU", "Variant", "On hand", "Reserved", "Available", "Status", ""]} empty={rows.length ? undefined : "Nothing to show."}>
          {rows.map((r) => <tr key={r.sku}><td className="font-semibold">{r.product}</td><td className="text-xs">{r.sku}</td><td>{r.variant || "-"}</td><td>{r.stock}</td><td>{r.reserved}</td><td className="font-bold">{r.available}</td><td>{r.available === 0 ? <Badge status="payment_failed">Out of stock</Badge> : r.low ? <Badge status="pending">Low</Badge> : <Badge status="active">Healthy</Badge>}</td><td>{can("inventory.manage") && <button onClick={() => setRow(r)} className="btn btn-outline btn-sm">Adjust</button>}</td></tr>)}
        </Table>
      )}
      <Modal open={!!row} onClose={() => setRow(null)} title={`Adjust ${row?.sku}`}>
        <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-4"><p className="text-sm text-navy-500">Available now: <b>{row?.available}</b>. Use a negative number to remove stock (damage, loss).</p><Input label="Change (+/-)" type="number" value={delta} onChange={(e) => setDelta(parseInt(e.target.value || "0", 10))} /><Input label="Reason (audited)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. New batch received" required minLength={3} /><button className="btn btn-primary w-full" disabled={m.isPending || delta === 0}>{m.isPending ? <Spinner /> : "Apply adjustment"}</button></form>
      </Modal>
    </div>
  );
}
