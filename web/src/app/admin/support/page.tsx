"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Badge, Spinner } from "@/components/Ui";
import { PageHead, Table, Tabs, usePerms } from "@/components/admin/shared";
import { date, titleCase } from "@/lib/format";

export default function Page() {
  const qc = useQueryClient(); const { can } = usePerms(); const [tab, setTab] = useState("tickets");
  const t = useQuery({ queryKey: ["admin-tickets"], queryFn: () => api.get<any[]>("/admin/tickets"), enabled: tab === "tickets" });
  const s = useQuery({ queryKey: ["admin-subs"], queryFn: () => api.get<any[]>("/admin/subscribers"), enabled: tab === "subs", retry: false });
  const m = useMutation({ mutationFn: (v: { id: string; status: string }) => api.patch(`/admin/tickets/${v.id}`, { status: v.status }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-tickets"] }) });
  return (
    <div>
      <PageHead title="Inbox" sub="Contact-form messages and newsletter subscribers" />
      <Tabs tabs={[["tickets", "Messages"], ["subs", "Subscribers"]]} value={tab} onChange={setTab} />
      {tab === "tickets" ? (t.isLoading ? <Spinner /> : <ul className="space-y-4">{(t.data || []).map((x) => <li key={x._id} className="card p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{x.name} <span className="font-normal text-navy-400">&lt;{x.email}&gt;</span></p><p className="text-xs text-navy-400">{titleCase(x.topic)} · {date(x.createdAt, true)}</p></div>{can("tickets.manage") ? <select value={x.status} onChange={(e) => m.mutate({ id: x._id, status: e.target.value })} className="field !w-auto !py-2" aria-label="Status">{["open", "in_progress", "closed"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select> : <Badge status={x.status} />}</div><p className="mt-3 text-sm text-navy-700">{x.message}</p></li>)}{t.data?.length === 0 && <p className="card p-8 text-center text-sm text-navy-400">No messages.</p>}</ul>)
      : (s.isLoading ? <Spinner /> : s.error ? <p className="card p-6 text-sm text-navy-500">You do not have access to subscribers.</p> : <Table head={["Email", "Subscribed", "Source", "Consent"]} empty={s.data?.length ? undefined : "No subscribers."}>{(s.data || []).map((x) => <tr key={x._id}><td className="font-semibold">{x.email}</td><td>{date(x.consentAt)}</td><td>{x.source || "-"}</td><td className="text-xs text-navy-500">{x.consentText}</td></tr>)}</Table>)}
    </div>
  );
}
