import HomeClient from "@/components/home/HomeClient";
import { serverGet } from "@/lib/server";
import type { Product, Review } from "@/lib/types";
import type { Faq } from "@/components/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featured, faqs] = await Promise.all([
    serverGet<Product[]>("/products?featured=true&limit=4", []),
    serverGet<{ data?: Faq[] }>("/content/faqs", {}),
  ]);
  return <HomeClient featured={featured.data} faqs={(faqs.data as any)?.data || []} />;
}
