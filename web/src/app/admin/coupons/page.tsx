"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { Input, Select, Spinner } from "@/components/Ui";
import { Modal, PageHead, Table, usePerms } from "@/components/admin/shared";
import { inr, date } from "@/lib/format";
import { useUI } from "@/store/ui";

type C = { _id: string; code: string; description?: string; type: "percent" | "fixed"; value: number; maxDiscount?: number; minOrder: number; categories: string[]; validFrom?: string; validTo?: string; usageLimit: number; usedCount: number; active: boolean };
const blank = { code: "", description: "", type: "percent", value: 10, maxDiscount: 0, minOrder: 0, categories: "", validTo: "", usageLimit: 0, active: true };

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { can } = usePerms();
  const { data, isLoading } = useQuery({ queryKey: ["admin-coupons"], queryFn: () => api.get<C[]>("/admin/coupons") });
  const [form, setForm] = useState<any>(null); const [err, setErr] = useState("");
  const save = useMutation({
    mutationFn: () => { const f = form; const body = { code: f.code, description: f.description || undefined, type: f.type, value: f.type === "fixed" ? Math.round(Number(f.value) * 100) : Number(f.value), maxDiscount: f.type === "percent" && Number(f.maxDiscount) ? Math.round(Number(f.maxDiscount) * 100) : undefined, minOrder: Math.round(Number(f.minOrder) * 100), categories: String(f.categories || "").split(",").map((s: string) => s.trim()).filter(Boolean), validTo: f.validTo ? new Date(f.validTo).toISOString() : null, usageLimit: Number(f.usageLimit), active: f.active }; return f._id ? api.put(`/admin/coupons/${f._id}`, body) : api.post("/admin/coupons", body); },
    onSuccess: () => { toast("Coupon saved"); setForm(null); qc.invalidateQueries({ queryKey: ["admin-coupons"] }); }, onError: (e) => setErr(errorMessage(e)),
  });
  const del = useMutation({ mutationFn: (id: string) => api.del(`/admin/coupons/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-coupons"] }) });
  const edit = (c: C) => { setErr(""); setForm({ ...c, value: c.type === "fixed" ? c.value / 100 : c.value, maxDiscount: (c.maxDiscount || 0) / 100, minOrder: c.minOrder / 100, categories: c.categories.join(", "), validTo: c.validTo ? c.validTo.slice(0, 10) : "" }); };
  const set = (k: string, v: any) => setForm({ ...form, [k]: v });
  return (
    <div>
      <PageHead title="Coupons" sub="Discount codes with limits and validity" action={can("coupons.manage") && <button onClick={() => { setErr(""); setForm({ ...blank }); }} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" />New coupon</button>} />
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["Code", "Discount", "Min order", "Valid until", "Used", "Status", ""]} empty={data?.length ? undefined : "No coupons yet."}>
          {(data || []).map((c) => <tr key={c._id}><td><b>{c.code}</b><br /><span className="text-xs text-navy-400">{c.description}</span></td><td>{c.type === "percent" ? `${c.value}%${c.maxDiscount ? ` (max ${inr(c.maxDiscount)})` : ""}` : inr(c.value)}</td><td>{c.minOrder ? inr(c.minOrder) : "-"}</td><td>{c.validTo ? date(c.validTo) : "No expiry"}</td><td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td><td>{c.active ? "Active" : "Disabled"}</td><td className="whitespace-nowrap">{can("coupons.manage") && <><button onClick={() => edit(c)} className="btn btn-outline btn-sm mr-2">Edit</button><button onClick={() => confirm("Delete coupon?") && del.mutate(c._id)} aria-label="Delete"><Trash2 className="inline h-4 w-4 text-navy-400 hover:text-red-600" /></button></>}</td></tr>)}
        </Table>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? "Edit coupon" : "New coupon"}>
        {form && <form onSubmit={(e) => { e.preventDefault(); setErr(""); save.mutate(); }} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Code" value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} required /><Select label="Type" value={form.type} onChange={(e) => set("type", e.target.value)}><option value="percent">Percentage</option><option value="fixed">Fixed amount (₹)</option></Select></div>
          <Input label="Description" value={form.description || ""} onChange={(e) => set("description", e.target.value)} />
          <div className="grid gap-4 sm:grid-cols-3"><Input label={form.type === "percent" ? "Percent" : "Amount (₹)"} type="number" value={form.value} onChange={(e) => set("value", e.target.value)} required /><Input label="Max discount (₹)" type="number" value={form.maxDiscount} onChange={(e) => set("maxDiscount", e.target.value)} disabled={form.type !== "percent"} /><Input label="Min order (₹)" type="number" value={form.minOrder} onChange={(e) => set("minOrder", e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Valid until" type="date" value={form.validTo} onChange={(e) => set("validTo", e.target.value)} /><Input label="Usage limit (0 = unlimited)" type="number" value={form.usageLimit} onChange={(e) => set("usageLimit", e.target.value)} /></div>
          <Input label="Categories (comma separated, blank = all)" value={form.categories} onChange={(e) => set("categories", e.target.value)} hint="headphones, accessories, bundles, spares" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} className="accent-[#FF6B2C]" />Active</label>
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
          <button className="btn btn-primary w-full" disabled={save.isPending}>{save.isPending ? <Spinner /> : "Save coupon"}</button>
        </form>}
      </Modal>
    </div>
  );
}
