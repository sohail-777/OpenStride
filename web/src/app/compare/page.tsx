import type { Metadata } from "next";
import CompareClient from "@/components/shop/CompareClient";
import { serverGet } from "@/lib/server";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Compare models", description: "Compare OpenStride Run, Ride and Lite side by side on verified specifications." };

export default async function ComparePage() {
  const { data } = await serverGet<Product[]>("/products?category=headphones&limit=10", []);
  return <CompareClient products={data} />;
}
