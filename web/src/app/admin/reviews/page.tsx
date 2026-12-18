"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Spinner } from "@/components/Ui";
import { PageHead, Tabs } from "@/components/admin/shared";
import Stars from "@/components/Stars";
import { date } from "@/lib/format";
import { useUI } from "@/store/ui";

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const [tab, setTab] = useState("pending");
  const { data, isLoading } = useQuery({ queryKey: ["admin-reviews", tab], queryFn: () => api.get<any[]>("/admin/reviews", { status: tab }) });
  const m = useMutation({ mutationFn: (v: { id: string; status: string }) => api.post(`/admin/reviews/${v.id}/moderate`, { status: v.status }), onSuccess: () => { toast("Review updated"); qc.invalidateQueries({ queryKey: ["admin-reviews"] }); }, onError: (e) => toast(errorMessage(e), "error") });
  return (
    <div>
      <PageHead title="Review moderation" sub="Only verified-purchase reviews appear after approval" />
      <Tabs tabs={[["pending", "Pending"], ["published", "Published"], ["rejected", "Rejected"]]} value={tab} onChange={setTab} />
      {isLoading ? <Spinner /> : !data?.length ? <p className="card p-8 text-center text-sm text-navy-400">Nothing here.</p> : <ul className="space-y-4">{data.map((r) => <li key={r._id} className="card p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><Stars value={r.rating} /><p className="mt-1 text-xs text-navy-400">{r.name} · {r.productId?.name} · {date(r.createdAt)}</p></div><div className="flex gap-2">{tab !== "published" && <button onClick={() => m.mutate({ id: r._id, status: "published" })} className="btn btn-dark btn-sm">Publish</button>}{tab !== "rejected" && <button onClick={() => m.mutate({ id: r._id, status: "rejected" })} className="btn btn-outline btn-sm">Reject</button>}</div></div>{r.title && <p className="mt-2 font-semibold">{r.title}</p>}<p className="mt-1 text-sm text-navy-600">{r.comment}</p></li>)}</ul>}
    </div>
  );
}
