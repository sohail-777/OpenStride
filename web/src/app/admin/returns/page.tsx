"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import type { Rma } from "@/lib/types";
import { Badge, Select, Spinner, Textarea } from "@/components/Ui";
import { Modal, PageHead, Table, Tabs, usePerms } from "@/components/admin/shared";
import { date, titleCase } from "@/lib/format";
import { useUI } from "@/store/ui";

const NEXT: Record<string, string[]> = { requested: ["approved", "rejected"], approved: ["pickup_scheduled", "closed"], pickup_scheduled: ["received"], received: ["inspected"], inspected: ["refunded", "replaced", "repaired", "rejected"], refunded: ["closed"], replaced: ["closed"], repaired: ["closed"], rejected: [], closed: [] };

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { can } = usePerms();
  const [tab, setTab] = useState("open"); const [sel, setSel] = useState<Rma | null>(null); const [note, setNote] = useState(""); const [resolution, setResolution] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["admin-rma"], queryFn: () => api.get<Rma[]>("/admin/returns") });
  const m = useMutation({ mutationFn: (status: string) => api.post<Rma>(`/admin/returns/${sel!._id}/status`, { status, note: note || undefined, resolution: resolution || undefined }), onSuccess: (r) => { toast(`Marked ${titleCase(r.status)}`); setSel(r); setNote(""); qc.invalidateQueries({ queryKey: ["admin-rma"] }); }, onError: (e) => toast(errorMessage(e), "error") });
  const list = (data || []).filter((r) => (tab === "open" ? !["closed", "rejected", "refunded", "replaced", "repaired"].includes(r.status) : true));
  return (
    <div>
      <PageHead title="Returns & warranty claims" sub="Review requests, schedule pickups, inspect and resolve" />
      <Tabs tabs={[["open", "Open"], ["all", "All"]]} value={tab} onChange={setTab} />
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["RMA", "Order", "Type", "Items", "Date", "Status"]} empty={list.length ? undefined : "No requests."}>
          {list.map((r) => <tr key={r._id} className="cursor-pointer hover:bg-navy-50" onClick={() => { setSel(r); setResolution(r.resolution || ""); }}><td className="font-semibold">{r.rmaNumber}</td><td>{typeof r.orderId === "object" ? r.orderId?.orderNumber : "-"}</td><td>{titleCase(r.type)}</td><td>{r.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</td><td>{date(r.createdAt)}</td><td><Badge status={r.status} /></td></tr>)}
        </Table>
      )}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.rmaNumber || ""}>
        {sel && <div className="space-y-4 text-sm">
          <div className="flex gap-2"><Badge status={sel.status} /><span className="chip">{titleCase(sel.type)}</span></div>
          <p className="rounded-xl bg-navy-50 p-3">{sel.reason}</p>
          <ul className="text-navy-600">{sel.items.map((i) => <li key={i.sku}>{i.name} × {i.qty} {i.serialNo && <span className="text-xs text-navy-400">· Serial {i.serialNo}</span>}</li>)}</ul>
          {can("returns.manage") && (NEXT[sel.status] || []).length > 0 && <div className="space-y-3 rounded-xl border border-navy-100 p-4">
            <Select label="Resolution" value={resolution} onChange={(e) => setResolution(e.target.value)}><option value="">Not decided</option><option value="refund">Refund</option><option value="replacement">Replacement</option><option value="repair">Repair</option><option value="store_credit">Store credit</option></Select>
            <Textarea label="Note to customer" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap gap-2">{NEXT[sel.status].map((s) => <button key={s} onClick={() => m.mutate(s)} disabled={m.isPending} className={`btn btn-sm ${s === "rejected" ? "btn-outline !text-red-600" : "btn-dark"}`}>{titleCase(s)}</button>)}</div></div>}
          <ul className="space-y-2 border-t border-navy-100 pt-3">{[...sel.timeline].reverse().map((t, i) => <li key={i} className="text-xs text-navy-500"><b className="text-navy-900">{titleCase(t.status)}</b> · {date(t.at, true)}{t.note ? ` · ${t.note}` : ""}</li>)}</ul>
        </div>}
      </Modal>
    </div>
  );
}
