"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product, Meta } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import { EmptyState, SkeletonCard } from "@/components/Ui";

const CATS = [["", "All"], ["headphones", "Headphones"], ["bundles", "Kits & bundles"], ["accessories", "Accessories"], ["spares", "Spares"]];
const ACTS = [["running", "Running"], ["cycling", "Cycling"], ["gym", "Gym"], ["commute", "Commute"]];
const SORTS = [["featured", "Featured"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"], ["new", "New Arrivals"], ["rating", "Top Rated"]];
const PRICES = [["", "Any price"], ["0-3000", "Under ₹3,000"], ["3000-7000", "₹3,000 – ₹7,000"], ["7000-9999", "₹7,000 – ₹9,999"], ["10000-", "₹10,000 +"]];

export default function ShopClient() {
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(sp.get("q") || "");
  const category = sp.get("category") || ""; const activity = sp.get("activity") || ""; const sort = sp.get("sort") || "featured";
  const price = sp.get("price") || ""; const inStock = sp.get("inStock") === "1"; const page = Number(sp.get("page") || 1); const query = sp.get("q") || "";
  const [min, max] = price.split("-");

  const set = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!("page" in patch)) p.delete("page");
    router.replace(`${path}?${p.toString()}`, { scroll: false });
  };
  useEffect(() => { const t = setTimeout(() => { if (q !== query) set({ q: q || null }); }, 350); return () => clearTimeout(t); /* eslint-disable-next-line */ }, [q]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", category, activity, sort, price, inStock, page, query],
    queryFn: () => api.getWithMeta<Product[]>("/products", { category, activity, sort, minPrice: min || undefined, maxPrice: max || undefined, inStock: inStock ? "true" : undefined, page, limit: 12, q: query || undefined }),
    placeholderData: (prev) => prev,
  });
  const items = data?.data || []; const meta = data?.meta as Meta | undefined;
  const active = [category && CATS.find((c) => c[0] === category)?.[1], activity && ACTS.find((c) => c[0] === activity)?.[1], price && PRICES.find((c) => c[0] === price)?.[1], inStock && "In stock", query && `“${query}”`].filter(Boolean) as string[];

  const Filters = (
    <div className="space-y-7">
      <div><p className="label">Category</p><div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">{CATS.map(([v, l]) => <button key={v} onClick={() => set({ category: v || null })} className={`rounded-xl px-3 py-2 text-left text-sm transition ${category === v ? "bg-navy-900 font-semibold text-white" : "bg-navy-50 text-navy-700 hover:bg-navy-100"}`}>{l}</button>)}</div></div>
      <div><p className="label">Activity</p><div className="flex flex-wrap gap-2">{ACTS.map(([v, l]) => <button key={v} onClick={() => set({ activity: activity === v ? null : v })} className={`chip transition ${activity === v ? "!bg-accent !text-white" : "hover:bg-brand-100"}`}>{l}</button>)}</div></div>
      <div><p className="label">Price</p><div className="space-y-1.5">{PRICES.map(([v, l]) => <label key={v} className="flex cursor-pointer items-center gap-2 text-sm"><input type="radio" name="price" checked={price === v} onChange={() => set({ price: v || null })} className="accent-[#FF6B2C]" />{l}</label>)}</div></div>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium"><input type="checkbox" checked={inStock} onChange={(e) => set({ inStock: e.target.checked ? "1" : null })} className="h-4 w-4 accent-[#FF6B2C]" />In stock only</label>
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Shop</p><h1 className="h-display mt-1 text-4xl">{category ? CATS.find((c) => c[0] === category)?.[1] : "All products"}</h1><p className="mt-1 text-sm text-navy-500">{meta ? `${meta.total} product${meta.total === 1 ? "" : "s"}` : " "}</p></div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <div className="relative flex-1 sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="field !pl-9" /></div>
          <select value={sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort" className="field !w-auto">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button onClick={() => setOpen(true)} className="btn btn-outline lg:hidden" aria-label="Filters"><SlidersHorizontal className="h-4 w-4" /></button>
        </div>
      </div>

      {active.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {active.map((a) => <span key={a} className="chip bg-brand-100 text-brand">{a}</span>)}
          <button onClick={() => { setQ(""); router.replace(path); }} className="text-xs font-semibold text-navy-500 underline">Clear all</button>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-24">{Filters}</div></aside>
        <div>
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : items.length === 0 ? (
            <EmptyState title="No products match" text="Try removing a filter or searching for something else." action={<button onClick={() => { setQ(""); router.replace(path); }} className="btn btn-primary">Clear filters</button>} />
          ) : (
            <>
              <motion.div layout className={`grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
                <AnimatePresence mode="popLayout">{items.map((p, i) => <ProductCard key={p._id} p={p} index={i} />)}</AnimatePresence>
              </motion.div>
              {meta && meta.pages > 1 && (
                <nav className="mt-10 flex justify-center gap-2" aria-label="Pagination">
                  {Array.from({ length: meta.pages }).map((_, i) => <button key={i} onClick={() => set({ page: String(i + 1) })} aria-current={meta.page === i + 1} className={`h-10 w-10 rounded-full text-sm font-semibold ${meta.page === i + 1 ? "bg-navy-900 text-white" : "bg-navy-50 hover:bg-navy-100"}`}>{i + 1}</button>)}
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-[70] bg-navy-950/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div className="fixed bottom-0 left-0 right-0 z-[80] max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
              <div className="mb-5 flex items-center justify-between"><h2 className="h-display text-lg">Filters</h2><button onClick={() => setOpen(false)} aria-label="Close filters"><X className="h-5 w-5" /></button></div>
              {Filters}
              <button onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">Show results</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
