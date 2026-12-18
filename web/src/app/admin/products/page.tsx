"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Product, Variant } from "@/lib/types";
import { Badge, Input, Select, Spinner, Textarea } from "@/components/Ui";
import { Modal, PageHead, Table, usePerms } from "@/components/admin/shared";
import ProductArt from "@/components/ProductArt";
import { inr } from "@/lib/format";
import { useUI } from "@/store/ui";

const ARTS = ["headphones", "headphones-ride", "case", "cable", "armband", "earplugs", "kit-run", "kit-ride"];
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const blank = () => ({ name: "", sku: "", category: "headphones", activities: "running", tagline: "", shortDescription: "", description: "", price: "", mrp: "", art: "headphones", warrantyMonths: 12, status: "draft", featured: false, claimsApproved: false, highlights: "", inTheBox: "", fitNotes: "", specs: "[]", certifications: "", tags: "", variants: [{ sku: "", colour: "", colourHex: "#111827", size: "", stock: 10, lowStockThreshold: 8, priceDelta: 0 }] as any[] });

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const { can } = usePerms();
  const [q, setQ] = useState(""); const [f, setF] = useState<any>(null); const [err, setErr] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["admin-products", q], queryFn: () => api.getWithMeta<Product[]>("/admin/products", { q, limit: 50 }) });
  const toForm = (p: Product) => ({ _id: p._id, name: p.name, sku: p.sku, category: p.category, activities: p.activities.join(", "), tagline: p.tagline || "", shortDescription: p.shortDescription || "", description: p.description || "", price: p.price / 100, mrp: p.mrp ? p.mrp / 100 : "", art: p.art, warrantyMonths: p.warrantyMonths, status: p.status, featured: p.featured, claimsApproved: p.claimsApproved, highlights: p.highlights.join("\n"), inTheBox: p.inTheBox.join("\n"), fitNotes: p.fitNotes.join("\n"), specs: JSON.stringify(p.specs, null, 2), certifications: p.certifications.join(", "), tags: p.tags.join(", "), variants: p.variants.map((v: Variant) => ({ ...v, priceDelta: v.priceDelta / 100 })) });
  const save = useMutation({
    mutationFn: () => {
      let specs: any = []; try { specs = JSON.parse(f.specs || "[]"); } catch { throw new Error("Specs must be valid JSON"); }
      const body = { name: f.name, sku: f.sku, category: f.category, activities: String(f.activities).split(",").map((s) => s.trim()).filter(Boolean), tagline: f.tagline || undefined, shortDescription: f.shortDescription || undefined, description: f.description || undefined, price: Math.round(Number(f.price) * 100), mrp: f.mrp ? Math.round(Number(f.mrp) * 100) : null, art: f.art, warrantyMonths: Number(f.warrantyMonths), status: f.status, featured: f.featured, claimsApproved: f.claimsApproved, highlights: lines(f.highlights), inTheBox: lines(f.inTheBox), fitNotes: lines(f.fitNotes), specs, certifications: String(f.certifications).split(",").map((s) => s.trim()).filter(Boolean), tags: String(f.tags).split(",").map((s) => s.trim()).filter(Boolean), compatibility: [], images: [], variants: f.variants.map((v: any) => ({ sku: v.sku, colour: v.colour || undefined, colourHex: v.colourHex || undefined, size: v.size || undefined, stock: Number(v.stock), lowStockThreshold: Number(v.lowStockThreshold), priceDelta: Math.round(Number(v.priceDelta || 0) * 100) })) };
      return f._id ? api.put(`/admin/products/${f._id}`, body) : api.post("/admin/products", body);
    },
    onSuccess: () => { toast("Product saved"); setF(null); qc.invalidateQueries({ queryKey: ["admin-products"] }); }, onError: (e) => setErr(errorMessage(e)),
  });
  const archive = useMutation({ mutationFn: (id: string) => api.del(`/admin/products/${id}`), onSuccess: () => { toast("Product archived"); qc.invalidateQueries({ queryKey: ["admin-products"] }); } });
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  const setV = (i: number, k: string, v: any) => setF({ ...f, variants: f.variants.map((x: any, j: number) => (j === i ? { ...x, [k]: v } : x)) });

  return (
    <div>
      <PageHead title="Products" sub="Catalogue, pricing, specifications and visibility" action={can("products.manage") && <button onClick={() => { setErr(""); setF(blank()); }} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" />New product</button>} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="field mb-4 max-w-xs" aria-label="Search products" />
      {isLoading ? <Spinner className="h-6 w-6" /> : (
        <Table head={["", "Product", "Category", "Price", "Stock", "Claims", "Status", ""]} empty={data?.data.length ? undefined : "No products."}>
          {(data?.data || []).map((p) => <tr key={p._id}><td className="w-16"><div className="h-12 w-14 rounded-lg bg-navy-50"><ProductArt art={p.art} color={p.variants[0]?.colourHex} className="p-1" /></div></td><td><b>{p.name}</b><br /><span className="text-xs text-navy-400">{p.sku}</span></td><td className="capitalize">{p.category}</td><td>{inr(p.price)}</td><td>{p.totalStock ?? p.variants.reduce((a, v) => a + v.available, 0)}</td><td>{p.category === "headphones" ? (p.claimsApproved ? <Badge status="active">Approved</Badge> : <Badge status="pending">Pending</Badge>) : "-"}</td><td><Badge status={p.status} /></td><td className="whitespace-nowrap">{can("products.manage") && <><button onClick={() => { setErr(""); setF(toForm(p)); }} className="btn btn-outline btn-sm mr-2">Edit</button>{p.status !== "archived" && <button onClick={() => confirm("Archive this product?") && archive.mutate(p._id)} aria-label="Archive"><Trash2 className="inline h-4 w-4 text-navy-400 hover:text-red-600" /></button>}</>}</td></tr>)}
        </Table>
      )}
      <Modal open={!!f} onClose={() => setF(null)} title={f?._id ? "Edit product" : "New product"} wide>
        {f && <form onSubmit={(e) => { e.preventDefault(); setErr(""); save.mutate(); }} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3"><Input label="Name" value={f.name} onChange={(e) => set("name", e.target.value)} required className="sm:col-span-2" /><Input label="SKU" value={f.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} required /></div>
          <div className="grid gap-4 sm:grid-cols-4"><Select label="Category" value={f.category} onChange={(e) => set("category", e.target.value)}>{["headphones", "accessories", "bundles", "spares"].map((c) => <option key={c}>{c}</option>)}</Select><Input label="Price (₹, incl. GST)" type="number" value={f.price} onChange={(e) => set("price", e.target.value)} required /><Input label="MRP (₹)" type="number" value={f.mrp} onChange={(e) => set("mrp", e.target.value)} /><Input label="Warranty (months)" type="number" value={f.warrantyMonths} onChange={(e) => set("warrantyMonths", e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-3"><Select label="Illustration" value={f.art} onChange={(e) => set("art", e.target.value)}>{ARTS.map((c) => <option key={c}>{c}</option>)}</Select><Input label="Activities" value={f.activities} onChange={(e) => set("activities", e.target.value)} hint="running, cycling, gym, commute" /><Select label="Status" value={f.status} onChange={(e) => set("status", e.target.value)}>{["draft", "active", "archived"].map((c) => <option key={c}>{c}</option>)}</Select></div>
          <Input label="Tagline" value={f.tagline} onChange={(e) => set("tagline", e.target.value)} /><Textarea label="Short description" rows={2} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /><Textarea label="Description (blank line = new paragraph)" rows={4} value={f.description} onChange={(e) => set("description", e.target.value)} />
          <div className="grid gap-4 sm:grid-cols-3"><Textarea label="Highlights (one per line)" rows={4} value={f.highlights} onChange={(e) => set("highlights", e.target.value)} /><Textarea label="In the box (one per line)" rows={4} value={f.inTheBox} onChange={(e) => set("inTheBox", e.target.value)} /><Textarea label="Fit notes (one per line)" rows={4} value={f.fitNotes} onChange={(e) => set("fitNotes", e.target.value)} /></div>
          <Textarea label="Specifications (JSON: [{group, items:[{label,value,note}]}])" rows={6} className="font-mono" value={f.specs} onChange={(e) => set("specs", e.target.value)} />
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Certifications" value={f.certifications} onChange={(e) => set("certifications", e.target.value)} hint="e.g. BIS R-xxxx, WPC ETA-xxxx" /><Input label="Tags" value={f.tags} onChange={(e) => set("tags", e.target.value)} /></div>
          <div><div className="mb-2 flex items-center justify-between"><p className="label !mb-0">Variants & stock</p><button type="button" className="text-sm font-semibold text-brand" onClick={() => setF({ ...f, variants: [...f.variants, { sku: "", colour: "", colourHex: "#111827", size: "", stock: 0, lowStockThreshold: 8, priceDelta: 0 }] })}>+ Add variant</button></div>
            <div className="space-y-2">{f.variants.map((v: any, i: number) => <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-navy-50 p-3 sm:grid-cols-[1.4fr_1fr_60px_1fr_.7fr_.7fr_.8fr_auto]">
              <input className="field !py-2" placeholder="SKU" value={v.sku} onChange={(e) => setV(i, "sku", e.target.value.toUpperCase())} aria-label="Variant SKU" required /><input className="field !py-2" placeholder="Colour" value={v.colour || ""} onChange={(e) => setV(i, "colour", e.target.value)} aria-label="Colour" /><input type="color" className="h-10 w-full rounded-lg" value={v.colourHex || "#111827"} onChange={(e) => setV(i, "colourHex", e.target.value)} aria-label="Colour hex" /><input className="field !py-2" placeholder="Size" value={v.size || ""} onChange={(e) => setV(i, "size", e.target.value)} aria-label="Size" /><input type="number" className="field !py-2" placeholder="Stock" value={v.stock} onChange={(e) => setV(i, "stock", e.target.value)} aria-label="Stock" /><input type="number" className="field !py-2" placeholder="Low at" value={v.lowStockThreshold} onChange={(e) => setV(i, "lowStockThreshold", e.target.value)} aria-label="Low stock threshold" /><input type="number" className="field !py-2" placeholder="+₹" value={v.priceDelta} onChange={(e) => setV(i, "priceDelta", e.target.value)} aria-label="Price delta" />
              <button type="button" disabled={f.variants.length === 1} onClick={() => setF({ ...f, variants: f.variants.filter((_: any, j: number) => j !== i) })} aria-label="Remove variant" className="disabled:opacity-30"><Trash2 className="h-4 w-4 text-navy-400" /></button></div>)}</div></div>
          <div className="flex flex-wrap gap-6 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-[#FF6B2C]" />Featured on homepage</label><label className="flex items-center gap-2"><input type="checkbox" checked={f.claimsApproved} onChange={(e) => set("claimsApproved", e.target.checked)} className="accent-[#FF6B2C]" />Specification claims approved (required to publish headphones)</label></div>
          {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
          <button className="btn btn-primary w-full" disabled={save.isPending}>{save.isPending ? <Spinner /> : "Save product"}</button>
        </form>}
      </Modal>
    </div>
  );
}
