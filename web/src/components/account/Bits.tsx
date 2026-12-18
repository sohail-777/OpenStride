"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Order, Meta } from "@/lib/types";
import { Badge, EmptyState, Spinner } from "@/components/Ui";
import { inr, date } from "@/lib/format";
import ProductArt from "@/components/ProductArt";

export function useOrders(page = 1, limit = 10) {
  return useQuery({ queryKey: ["my-orders", page, limit], queryFn: () => api.getWithMeta<Order[]>("/orders", { page, limit }) });
}

export function OrderList({ limit = 10, page = 1 }: { limit?: number; page?: number }) {
  const { data, isLoading } = useOrders(page, limit);
  if (isLoading) return <div className="flex justify-center py-10"><Spinner className="h-6 w-6" /></div>;
  const orders = data?.data || [];
  if (!orders.length) return <EmptyState title="No orders yet" text="When you place an order it will show up here." action={<Link href="/shop" className="btn btn-primary">Start shopping</Link>} />;
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o._id}>
          <Link href={`/order/${o.orderNumber}`} className="card flex flex-wrap items-center gap-4 p-5 transition hover:border-accent hover:shadow-soft">
            <div className="flex -space-x-3">{o.items.slice(0, 3).map((i) => <div key={i.sku} className="h-12 w-12 rounded-full border-2 border-white bg-navy-50"><ProductArt art={i.art} color={i.colourHex} className="p-1.5" /></div>)}</div>
            <div className="min-w-0 flex-1"><p className="font-display font-semibold">{o.orderNumber}</p><p className="truncate text-xs text-navy-500">{date(o.createdAt)} · {o.items.map((i) => i.name).join(", ")}</p></div>
            <div className="text-right"><p className="font-bold">{inr(o.amounts.total)}</p><Badge status={o.status} /></div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
export type { Meta };
