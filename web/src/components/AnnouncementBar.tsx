"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function AnnouncementBar() {
  const { data } = useQuery({ queryKey: ["content", "announcement"], queryFn: () => api.get<{ title?: string }>("/content/announcement"), staleTime: 5 * 60_000, retry: false });
  const text = data?.title || "Free shipping above ₹999 · 12-month warranty · 14-day easy returns";
  const items = Array.from({ length: 6 }, () => text);
  return (
    <div className="overflow-hidden bg-navy-900 py-2 text-xs font-medium text-navy-100" role="note">
      <div className="flex w-max animate-marquee gap-16 whitespace-nowrap hover:[animation-play-state:paused]">
        {[...items, ...items].map((t, i) => <span key={i} className="flex items-center gap-16">{t}<span className="text-accent">●</span></span>)}
      </div>
    </div>
  );
}
