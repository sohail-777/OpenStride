import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { serverGet } from "@/lib/server";
import type { Product } from "@/lib/types";
import ProductClient from "@/components/shop/ProductClient";
import { SITE, BRAND } from "@/lib/format";

export const dynamic = "force-dynamic";
type Data = { product: Product; related: Product[] };

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { data, ok } = await serverGet<Data | null>(`/products/${params.slug}`, null);
  if (!ok || !data) return { title: "Product not found" };
  return { title: data.product.seoTitle || data.product.name, description: data.product.seoDescription || data.product.shortDescription, openGraph: { title: data.product.name, description: data.product.shortDescription } };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { data, ok } = await serverGet<Data | null>(`/products/${params.slug}`, null);
  if (!ok || !data) notFound();
  const p = data.product;
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.shortDescription, sku: p.sku, brand: { "@type": "Brand", name: BRAND },
    offers: { "@type": "Offer", priceCurrency: "INR", price: (p.price / 100).toFixed(2), availability: (p.totalStock ?? 1) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${SITE}/products/${p.slug}` },
    ...(p.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount } } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductClient product={p} related={data.related} />
    </>
  );
}
