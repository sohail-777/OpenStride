"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LayoutDashboard, Package, ShoppingCart, Boxes, Tag, Users, RotateCcw, ShieldCheck, Star, FileText, LifeBuoy, UserCog, Menu, X, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/hooks";
import { Spinner } from "@/components/Ui";
import { usePerms } from "@/components/admin/shared";
import { Logo } from "@/components/Header";

const NAV = [
  ["/admin", "Dashboard", LayoutDashboard, "dashboard.view"], ["/admin/orders", "Orders", ShoppingCart, "orders.view"], ["/admin/products", "Products", Package, "products.view"], ["/admin/inventory", "Inventory", Boxes, "inventory.view"],
  ["/admin/coupons", "Coupons", Tag, "coupons.view"], ["/admin/customers", "Customers", Users, "customers.view"], ["/admin/returns", "Returns / RMA", RotateCcw, "returns.manage"], ["/admin/warranties", "Warranties", ShieldCheck, "warranties.view"],
  ["/admin/reviews", "Reviews", Star, "reviews.manage"], ["/admin/content", "Content (CMS)", FileText, "content.manage"], ["/admin/support", "Inbox", LifeBuoy, "tickets.manage"], ["/admin/users", "Staff & audit", UserCog, "users.manage"],
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth(); const router = useRouter(); const path = usePathname(); const { can, role } = usePerms(); const [open, setOpen] = useState(false);
  useEffect(() => { if (!loading && (!user || user.role === "customer")) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [loading, user, router, path]);
  useEffect(() => setOpen(false), [path]);
  if (loading || !user || user.role === "customer") return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  const items = NAV.filter(([, , , p]) => can(p));
  const Side = (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {items.map(([href, label, I]) => { const active = href === "/admin" ? path === href : path.startsWith(href); return (
        <Link key={href} href={href} className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "text-white" : "text-navy-200 hover:bg-white/5"}`}>
          {active && <motion.span layoutId="admin-pill" className="absolute inset-0 rounded-xl bg-white/10" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
          <I className="relative h-4 w-4" /><span className="relative">{label}</span>
        </Link>); })}
    </nav>
  );
  return (
    <div className="min-h-screen bg-navy-50 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 overflow-y-auto bg-navy-900 p-5 lg:flex">
        <Logo light /><div className="rounded-xl bg-white/5 p-3 text-xs text-navy-300"><p className="font-semibold text-white">{user.name}</p><p className="capitalize">{(role || user.role).replace(/_/g, " ")}</p></div>{Side}
        <Link href="/" className="mt-auto flex items-center gap-2 text-xs text-navy-300 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" />Back to store</Link>
      </aside>
      <div className="min-w-0">
        <div className="sticky top-0 z-40 flex items-center justify-between border-b border-navy-100 bg-white px-4 py-3 lg:hidden"><Logo /><button onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button></div>
        {open && <div className="bg-navy-900 p-4 lg:hidden">{Side}</div>}
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
