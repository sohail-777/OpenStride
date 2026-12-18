import type { MetadataRoute } from "next";
import { SITE } from "@/lib/format";
import { serverGet } from "@/lib/server";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await serverGet<Product[]>("/products?limit=60", []);
  const staticPaths = ["", "/shop", "/why-open-ear", "/fit-finder", "/compare", "/learn", "/support", "/contact", "/track"];
  return [...staticPaths.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })), ...data.map((p) => ({ url: `${SITE}/products/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }))];
}
