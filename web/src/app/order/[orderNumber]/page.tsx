import type { Metadata } from "next";
import { Suspense } from "react";
import OrderClient from "@/components/orders/OrderClient";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export default function Page({ params }: { params: { orderNumber: string } }) {
  return <Suspense><OrderClient orderNumber={params.orderNumber} /></Suspense>;
}
