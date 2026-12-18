"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Warranty } from "@/lib/types";
import { OrderList } from "@/components/account/Bits";
import { Badge } from "@/components/Ui";
import { date } from "@/lib/format";
import { Reveal } from "@/components/Motion";

export default function Page() {
  const { data: devices } = useQuery({ queryKey: ["devices"], queryFn: () => api.get<Warranty[]>("/account/devices") });
  return (
    <div className="space-y-10">
      <Reveal><h1 className="h-display text-3xl">Overview</h1></Reveal>
      <section><div className="mb-4 flex items-center justify-between"><h2 className="h-display text-xl">Recent orders</h2><Link href="/account/orders" className="text-sm font-semibold text-brand">View all</Link></div><OrderList limit={3} /></section>
      <section><div className="mb-4 flex items-center justify-between"><h2 className="h-display text-xl">My devices</h2><Link href="/account/devices" className="text-sm font-semibold text-brand">Manage</Link></div>
        {devices && devices.length ? <ul className="grid gap-4 sm:grid-cols-2">{devices.slice(0, 4).map((d) => <li key={d._id} className="card p-4"><div className="flex justify-between"><p className="font-semibold">{d.productName}</p><Badge status={d.status} /></div><p className="text-xs text-navy-500">Serial {d.serialNo}</p><p className="text-xs text-navy-400">Warranty until {date(d.endDate)}</p></li>)}</ul> : <p className="card p-5 text-sm text-navy-500">Devices appear here after your order is delivered.</p>}</section>
    </div>
  );
}
