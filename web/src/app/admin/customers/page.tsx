"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order, User, Meta } from "@/lib/types";
import { inr, date } from "@/lib/format";
import { Badge, Spinner } from "@/components/Ui";
import { Modal, PageHead, Table } from "@/components/admin/shared";

type C = User & { orders: number; spent: number; createdAt: string };
export default function Page() {
  const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [sel, setSel] = useState<C | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["admin-customers", q, page], queryFn: () => api.getWithMeta<C[]>("/admin/customers", { q, page, limit: 15 }), placeholderData: (p) => p });
  const { data: orders } = useQuery({ queryKey: ["admin-cust-orders", sel?._id], queryFn: () => api.get<Order[]>(`/admin/customers/${sel!._id}/orders`), enabled: !!sel });
  const meta = data?.meta as Meta | undefined;
  return (
    <div>
      <PageHead title="Customers" sub="Directory and order history" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, email, phone" className="field mb-4 max-w-xs" aria-label="Search customers" />
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["Customer", "Phone", "Joined", "Orders", "Spent", "Marketing"]} empty={data?.data.length ? undefined : "No customers found."}>
          {(data?.data || []).map((c) => <tr key={c._id} className="cursor-pointer hover:bg-navy-50" onClick={() => setSel(c)}><td><b>{c.name}</b><br /><span className="text-xs text-navy-400">{c.email}</span></td><td>{c.phone || "-"}</td><td>{date(c.createdAt)}</td><td>{c.orders}</td><td className="font-semibold">{inr(c.spent)}</td><td>{c.marketingConsent ? "Opted in" : "No"}</td></tr>)}
        </Table>
      )}
      {meta && meta.pages > 1 && <div className="mt-4 flex justify-end gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-outline btn-sm">Prev</button><button disabled={page >= meta.pages} onClick={() => setPage(page + 1)} className="btn btn-outline btn-sm">Next</button></div>}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.name || ""} wide>
        {sel && <div className="space-y-4 text-sm"><p className="text-navy-500">{sel.email} · {sel.phone || "no phone"} · {sel.addresses.length} saved address(es)</p>{!orders ? <Spinner /> : orders.length === 0 ? <p>No orders yet.</p> : <ul className="divide-y divide-navy-100 rounded-xl border border-navy-100">{orders.map((o) => <li key={o._id} className="flex items-center justify-between p-3"><div><p className="font-semibold">{o.orderNumber}</p><p className="text-xs text-navy-400">{date(o.createdAt)}</p></div><div className="flex items-center gap-3"><b>{inr(o.amounts.total)}</b><Badge status={o.status} /></div></li>)}</ul>}</div>}
      </Modal>
    </div>
  );
}
