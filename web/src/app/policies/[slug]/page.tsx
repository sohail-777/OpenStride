import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { serverGet } from "@/lib/server";
import { Reveal } from "@/components/Motion";
import { date } from "@/lib/format";

export const dynamic = "force-dynamic";
type C = { slug: string; title: string; body: string; updatedAt: string };

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { data } = await serverGet<C | null>(`/content/${params.slug}`, null);
  return { title: data?.title || "Policy" };
}

export default async function PolicyPage({ params }: { params: { slug: string } }) {
  const { data, ok } = await serverGet<C | null>(`/content/${params.slug}`, null);
  if (!ok || !data) notFound();
  return (
    <div className="container-x max-w-3xl py-14">
      <Reveal><p className="eyebrow">{params.slug === "about" ? "About" : "Policy"}</p><h1 className="h-display mt-2 text-4xl">{data.title}</h1><p className="mt-2 text-xs text-navy-400">Last updated {date(data.updatedAt)}</p></Reveal>
      <Reveal delay={0.1}><div className="mt-8 space-y-5 leading-relaxed text-navy-700">{data.body.split("\n\n").map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div></Reveal>
    </div>
  );
}
