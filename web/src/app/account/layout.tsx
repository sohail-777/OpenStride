"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Package, ShieldCheck, RotateCcw, MapPin, UserCircle, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/lib/hooks";
import { Spinner } from "@/components/Ui";

const NAV = [["/account", "Overview", LayoutDashboard], ["/account/orders", "Orders", Package], ["/account/devices", "My devices", ShieldCheck], ["/account/returns", "Returns & claims", RotateCcw], ["/account/addresses", "Addresses", MapPin], ["/account/profile", "Profile", UserCircle]] as const;

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth(); const router = useRouter(); const path = usePathname();
  useEffect(() => { if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [loading, user, router, path]);
  if (loading || !user) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
      <aside>
        <div className="mb-6"><p className="eyebrow">My account</p><p className="h-display text-xl">Hi, {user.name.split(" ")[0]}</p></div>
        <nav className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col" aria-label="Account">
          {NAV.map(([href, label, I]) => { const active = path === href; return (
            <Link key={href} href={href} className={`relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${active ? "text-white" : "text-navy-700 hover:bg-navy-50"}`}>
              {active && <motion.span layoutId="acct-pill" className="absolute inset-0 rounded-xl bg-navy-900" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <I className="relative h-4 w-4" /><span className="relative">{label}</span>
            </Link>); })}
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
