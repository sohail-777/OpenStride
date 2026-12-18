import { Suspense } from "react";
import type { Metadata } from "next";
import ShopClient from "@/components/shop/ShopClient";

export const metadata: Metadata = { title: "Shop open-ear headphones, kits & accessories", description: "Browse OpenStride open-ear bone-conduction headphones, Runner and Cyclist kits, cases, cables and spares." };

export default function ShopPage() {
  return <Suspense fallback={<div className="container-x py-20"><div className="skeleton h-64" /></div>}><ShopClient /></Suspense>;
}
