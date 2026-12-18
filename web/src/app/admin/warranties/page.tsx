"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Badge, Spinner } from "@/components/Ui";
import { PageHead, Table, Tabs } from "@/components/admin/shared";
import { date } from "@/lib/format";

export default function Page() {
  const [tab, setTab] = useState("warranties"); const [q, setQ] = useState("");
  const w = useQuery({ queryKey: ["admin-warr", q], queryFn: () => api.get<any[]>("/admin/warranties", { q }), enabled: tab === "warranties" });
  const s = useQuery({ queryKey: ["admin-serials", q], queryFn: () => api.get<any[]>("/admin/serials", { q }), enabled: tab === "serials", retry: false });
  return (
    <div>
      <PageHead title="Warranties & serials" sub="Look up any device by serial number" />
      <Tabs tabs={[["warranties", "Warranties"], ["serials", "Serial registry"]]} value={tab} onChange={setTab} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search serial number" className="field mb-4 max-w-xs" aria-label="Search serial" />
      {tab === "warranties" ? (w.isLoading ? <Spinner /> : <Table head={["Serial", "Product", "Customer", "Start", "End", "Claims", "Status"]} empty={w.data?.length ? undefined : "No warranties found."}>{(w.data || []).map((x) => <tr key={x._id}><td className="font-semibold">{x.serialNo}</td><td>{x.productName}</td><td>{x.userId ? `${x.userId.name}` : <span className="text-navy-400">Unregistered</span>}</td><td>{date(x.startDate)}</td><td>{date(x.endDate)}</td><td>{x.claims?.length || 0}</td><td><Badge status={x.status} /></td></tr>)}</Table>)
      : (s.isLoading ? <Spinner /> : s.error ? <p className="card p-6 text-sm text-navy-500">Serial registry requires inventory access.</p> : <Table head={["Serial", "SKU", "Status", "Created"]} empty={s.data?.length ? undefined : "No serials."}>{(s.data || []).map((x) => <tr key={x._id}><td className="font-semibold">{x.serialNo}</td><td>{x.sku}</td><td><Badge status={x.status === "sold" ? "active" : "pending"}>{x.status}</Badge></td><td>{date(x.createdAt)}</td></tr>)}</Table>)}
    </div>
  );
}
