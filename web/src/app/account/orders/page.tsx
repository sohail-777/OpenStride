"use client";
import { useState } from "react";
import { OrderList, useOrders } from "@/components/account/Bits";

export default function Page() {
  const [page, setPage] = useState(1);
  const { data } = useOrders(page, 10); const pages = data?.meta?.pages || 1;
  return (
    <div><h1 className="h-display mb-6 text-3xl">Orders</h1><OrderList page={page} limit={10} />
      {pages > 1 && <div className="mt-6 flex gap-2">{Array.from({ length: pages }).map((_, i) => <button key={i} onClick={() => setPage(i + 1)} className={`h-9 w-9 rounded-full text-sm font-semibold ${page === i + 1 ? "bg-navy-900 text-white" : "bg-navy-50"}`}>{i + 1}</button>)}</div>}
    </div>
  );
}
