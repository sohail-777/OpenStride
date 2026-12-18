"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Input, Spinner, Textarea } from "@/components/Ui";
import { Modal, PageHead, Table } from "@/components/admin/shared";
import { date, titleCase } from "@/lib/format";
import { useUI } from "@/store/ui";

type C = { _id: string; slug: string; type: string; title?: string; body?: string; data?: any; status: string; version: number; updatedAt: string };

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { data, isLoading } = useQuery({ queryKey: ["admin-content"], queryFn: () => api.get<C[]>("/admin/content") });
  const [c, setC] = useState<any>(null); const [err, setErr] = useState("");
  const save = useMutation({
    mutationFn: () => { let d: any = undefined; if (c.type === "faq") { try { d = JSON.parse(c.dataText || "[]"); } catch { throw new Error("FAQ data must be valid JSON: [{\"q\":\"...\",\"a\":\"...\"}]"); } } return api.put(`/admin/content/${c.slug}`, { slug: c.slug, type: c.type, title: c.title, body: c.body, data: d, status: c.status }); },
    onSuccess: () => { toast("Content published"); setC(null); qc.invalidateQueries({ queryKey: ["admin-content"] }); qc.invalidateQueries({ queryKey: ["content"] }); }, onError: (e) => setErr(errorMessage(e)),
  });
  const open = (x: C) => { setErr(""); setC({ ...x, dataText: x.data ? JSON.stringify(x.data, null, 2) : "" }); };
  return (
    <div>
      <PageHead title="Content (CMS)" sub="Announcement bar, FAQs, policies and pages. Changes go live immediately." action={<button className="btn btn-primary btn-sm" onClick={() => { setErr(""); setC({ slug: "", type: "page", title: "", body: "", dataText: "", status: "published" }); }}>New page</button>} />
      {isLoading ? <Spinner /> : <Table head={["Slug", "Type", "Title", "Version", "Updated", ""]}>{(data || []).map((x) => <tr key={x._id}><td className="font-semibold">{x.slug}</td><td>{titleCase(x.type)}</td><td className="max-w-xs truncate">{x.title}</td><td>v{x.version}</td><td>{date(x.updatedAt)}</td><td><button onClick={() => open(x)} className="btn btn-outline btn-sm">Edit</button></td></tr>)}</Table>}
      <Modal open={!!c} onClose={() => setC(null)} title={c?.slug ? `Edit ${c.slug}` : "New content"} wide>
        {c && <form onSubmit={(e) => { e.preventDefault(); setErr(""); save.mutate(); }} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3"><Input label="Slug" value={c.slug} onChange={(e) => setC({ ...c, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} disabled={!!c._id} required /><div><label className="label">Type</label><select className="field" value={c.type} onChange={(e) => setC({ ...c, type: e.target.value })}>{["announcement", "banner", "faq", "page", "policy"].map((t) => <option key={t}>{t}</option>)}</select></div><div><label className="label">Status</label><select className="field" value={c.status} onChange={(e) => setC({ ...c, status: e.target.value })}><option>published</option><option>draft</option></select></div></div>
          <Input label={c.type === "announcement" ? "Announcement text" : "Title"} value={c.title || ""} onChange={(e) => setC({ ...c, title: e.target.value })} />
          {c.type === "faq" ? <Textarea label='FAQs as JSON: [{"q":"","a":""}]' rows={14} className="font-mono" value={c.dataText} onChange={(e) => setC({ ...c, dataText: e.target.value })} /> : c.type !== "announcement" && <Textarea label="Body (blank line = new paragraph)" rows={14} value={c.body || ""} onChange={(e) => setC({ ...c, body: e.target.value })} />}
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
          <button className="btn btn-primary w-full" disabled={save.isPending}>{save.isPending ? <Spinner /> : "Save & publish"}</button>
        </form>}
      </Modal>
    </div>
  );
}
