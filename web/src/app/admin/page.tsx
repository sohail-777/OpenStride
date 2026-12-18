"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Download } from "lucide-react";
import { api } from "@/lib/api";
import { inr, titleCase } from "@/lib/format";
import { CountUp } from "@/components/Motion";
import { PageHead, Tabs } from "@/components/admin/shared";
import { Badge, Spinner } from "@/components/Ui";

type D = { days: number; revenue: number; orders: number; aov: number; revenueChange: number | null; ordersChange: number | null; repeatRate: number; daily: { date: string; revenue: number; orders: number }[]; topProducts: { name: string; units: number; revenue: number }[]; byStatus: Record<string, number>; lowStock: { product: string; sku: string; variant: string; available: number }[]; pendingOrders: number; openReturns: number; pendingReviews: number; openContacts: number; customers: number };

function Delta({ v }: { v: number | null }) {
  if (v === null) return <span className="text-xs text-navy-400">no prior data</span>;
  const up = v >= 0;
  return <span className={`inline-flex items-center gap-1 text-xs font-semibold ${up ? "text-emerald-600" : "text-red-600"}`}>{up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}{Math.abs(v)}% vs previous</span>;
}

function Chart({ data }: { data: D["daily"] }) {
  if (!data.length) return <p className="py-16 text-center text-sm text-navy-400">No sales in this period yet.</p>;
  const W = 700, H = 220, P = 46; const max = Math.max(...data.map((d) => d.revenue), 1);
  const x = (i: number) => P + (data.length === 1 ? (W - 2 * P) / 2 : (i * (W - 2 * P)) / (data.length - 1)); const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.revenue)}`).join(" "); const area = `${line} L${x(data.length - 1)},${H - P} L${x(0)},${H - P} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily revenue chart">
      <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1F6FEB" stopOpacity=".3" /><stop offset="1" stopColor="#1F6FEB" stopOpacity="0" /></linearGradient></defs>
      {[0, 0.5, 1].map((t) => <g key={t}><line x1={P} x2={W - P} y1={y(max * t)} y2={y(max * t)} stroke="#E6EEFB" /><text x={P - 6} y={y(max * t) + 4} fontSize="10" textAnchor="end" fill="#7C8798">{inr(max * t, { compact: true })}</text></g>)}
      <motion.path d={area} fill="url(#g)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} />
      <motion.path d={line} fill="none" stroke="#1F6FEB" strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 } as any} animate={{ pathLength: 1 } as any} transition={{ duration: 1.2 }} />
      {data.map((d, i) => <motion.circle key={d.date} cx={x(i)} cy={y(d.revenue)} r="3.5" fill="#FF6B2C" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 + i * 0.02 }}><title>{`${d.date}: ${inr(d.revenue)} (${d.orders} orders)`}</title></motion.circle>)}
      <text x={P} y={H - 6} fontSize="10" fill="#7C8798">{data[0].date}</text><text x={W - P} y={H - 6} fontSize="10" textAnchor="end" fill="#7C8798">{data[data.length - 1].date}</text>
    </svg>
  );
}

export default function Page() {
  const [days, setDays] = useState("30");
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-dash", days], queryFn: () => api.get<D>("/admin/dashboard", { days }), retry: false });
  if (isLoading) return <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>;
  if (error || !data) return <div className="card p-10 text-center text-sm text-navy-500">You do not have access to the dashboard, or it could not be loaded.</div>;
  const kpis = [["Revenue", data.revenue, "₹", data.revenueChange, true], ["Orders", data.orders, "", data.ordersChange, false], ["Avg. order value", data.aov, "₹", null, true], ["Repeat rate", data.repeatRate, "%", null, false]] as const;
  const maxUnits = Math.max(...data.topProducts.map((t) => t.units), 1);
  return (
    <div>
      <PageHead title="Dashboard" sub="Executive overview" action={<div className="flex items-center gap-3"><Tabs tabs={[["7", "7d"], ["30", "30d"], ["90", "90d"]]} value={days} onChange={setDays} /><a href="/api/v1/admin/reports/orders.csv" className="btn btn-outline btn-sm -mt-5"><Download className="h-3.5 w-3.5" />CSV</a></div>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(([l, v, u, ch, money], i) => (
          <motion.div key={l} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-5"><p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{l}</p><p className="h-display mt-2 text-3xl">{money ? <>₹<CountUp to={Math.round((v as number) / 100)} /></> : <CountUp to={v as number} suffix={u} />}</p><div className="mt-1"><Delta v={ch as number | null} /></div></motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="card p-5"><h2 className="h-display mb-3 text-lg">Sales trend</h2><Chart data={data.daily} /></div>
        <div className="card p-5"><h2 className="h-display mb-4 text-lg">Top products</h2>{data.topProducts.length === 0 ? <p className="text-sm text-navy-400">No sales yet.</p> : <ul className="space-y-4">{data.topProducts.map((t) => <li key={t.name}><div className="mb-1 flex justify-between text-sm"><span className="font-medium">{t.name}</span><span className="text-navy-500">{t.units} sold</span></div><div className="h-2 overflow-hidden rounded-full bg-navy-100"><motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${(t.units / maxUnits) * 100}%` }} transition={{ duration: 0.8 }} /></div></li>)}</ul>}</div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5"><h2 className="h-display mb-4 text-lg">Needs attention</h2><ul className="space-y-3 text-sm">{[["Orders to process", data.pendingOrders, "/admin/orders"], ["Open returns / RMA", data.openReturns, "/admin/returns"], ["Reviews to moderate", data.pendingReviews, "/admin/reviews"], ["Open messages", data.openContacts, "/admin/support"]].map(([l, n, h]) => <li key={l as string}><Link href={h as string} className="flex items-center justify-between rounded-xl bg-navy-50 px-4 py-3 hover:bg-navy-100"><span>{l}</span><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${(n as number) > 0 ? "bg-accent text-white" : "bg-white text-navy-400"}`}>{n}</span></Link></li>)}</ul></div>
        <div className="card p-5"><h2 className="h-display mb-4 text-lg">Orders by status</h2><ul className="space-y-2 text-sm">{Object.entries(data.byStatus).length === 0 && <li className="text-navy-400">No orders yet.</li>}{Object.entries(data.byStatus).map(([s, n]) => <li key={s} className="flex items-center justify-between"><Badge status={s} /><span className="font-semibold">{n}</span></li>)}</ul></div>
        <div className="card p-5"><h2 className="h-display mb-4 text-lg">Low stock</h2>{data.lowStock.length === 0 ? <p className="text-sm text-emerald-700">All stock levels healthy.</p> : <ul className="space-y-2 text-sm">{data.lowStock.slice(0, 8).map((l) => <li key={l.sku} className="flex items-center justify-between"><span><span className="font-medium">{l.product}</span> <span className="text-xs text-navy-400">{titleCase(l.variant)}</span></span><span className={`font-bold ${l.available === 0 ? "text-red-600" : "text-amber-600"}`}>{l.available}</span></li>)}</ul>}<Link href="/admin/inventory" className="mt-3 inline-block text-sm font-semibold text-brand">Manage inventory</Link></div>
      </div>
      <p className="mt-6 text-xs text-navy-400">{data.customers} registered customers</p>
    </div>
  );
}
