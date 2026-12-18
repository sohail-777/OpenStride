"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, ShoppingBag, User as UserIcon, Menu, X, Headphones, LogOut, Package, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUI } from "@/store/ui";
import { useAuth, useCart } from "@/lib/hooks";
import { api } from "@/lib/api";
import { BRAND } from "@/lib/format";
import clsx from "clsx";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/why-open-ear", label: "Why Open-Ear" },
  { href: "/fit-finder", label: "Fit Finder" },
  { href: "/compare", label: "Compare" },
  { href: "/learn", label: "Learn" },
  { href: "/support", label: "Support" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label={`${BRAND} home`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white shadow-glow"><Headphones className="h-5 w-5" /></span>
      <span className={clsx("font-display text-lg font-bold tracking-tight", light ? "text-white" : "text-navy-900")}>{BRAND}</span>
    </Link>
  );
}

function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUI();
  const router = useRouter();
  const [q, setQ] = useState("");
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [setSearchOpen]);
  const go = (term: string) => { setSearchOpen(false); router.push(`/shop?q=${encodeURIComponent(term)}`); };
  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[90] bg-navy-950/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchOpen(false)}>
          <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} className="mx-auto mt-24 w-[92%] max-w-2xl rounded-2xl bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q.trim()); }} className="flex items-center gap-3">
              <Search className="h-5 w-5 text-navy-400" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search headphones, kits, accessories…" className="w-full bg-transparent py-2 text-lg outline-none" aria-label="Search products" />
              <kbd className="hidden rounded bg-navy-100 px-2 py-1 text-xs text-navy-500 sm:block">Esc</kbd>
            </form>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
              <span className="text-xs text-navy-400">Popular:</span>
              {["running", "cycling", "helmet", "case", "kit"].map((t) => <button key={t} onClick={() => go(t)} className="chip hover:bg-brand-100">{t}</button>)}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Header() {
  const path = usePathname();
  const qc = useQueryClient();
  const router = useRouter();
  const { menuOpen, setMenuOpen, setCartOpen, setSearchOpen, toast } = useUI();
  const { user } = useAuth();
  const { cart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [acct, setAcct] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setMenuOpen(false); setAcct(false); }, [path, setMenuOpen]);
  const count = cart?.count || 0;
  const isStaff = user && user.role !== "customer";

  const logout = async () => { await api.post("/auth/logout"); qc.setQueryData(["me"], { user: null }); qc.invalidateQueries({ queryKey: ["cart"] }); toast("Signed out"); router.push("/"); };

  return (
    <>
      <motion.header initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={clsx("sticky top-0 z-50 transition-all", scrolled ? "border-b border-navy-100 bg-white/85 shadow-sm backdrop-blur-xl" : "bg-white")}>
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((n) => {
              const active = path === n.href || path.startsWith(n.href + "/");
              return (
                <Link key={n.href} href={n.href} className="relative rounded-full px-4 py-2 text-sm font-medium text-navy-700 transition hover:text-navy-900">
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-navy-100" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{n.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1">
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="rounded-full p-2.5 text-navy-700 hover:bg-navy-100"><Search className="h-5 w-5" /></button>
            <div className="relative">
              <button onClick={() => (user ? setAcct(!acct) : router.push("/login"))} aria-label="Account" className="rounded-full p-2.5 text-navy-700 hover:bg-navy-100"><UserIcon className="h-5 w-5" /></button>
              <AnimatePresence>
                {acct && user && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-navy-100 bg-white p-2 shadow-soft">
                    <div className="px-3 py-2"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-navy-400">{user.email}</p></div>
                    <Link href="/account" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-navy-50"><Package className="h-4 w-4" />My account</Link>
                    {isStaff && <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-navy-50"><ShieldCheck className="h-4 w-4" />Admin console</Link>}
                    <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Sign out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={() => setCartOpen(true)} aria-label={`Cart, ${count} items`} className="relative rounded-full p-2.5 text-navy-700 hover:bg-navy-100">
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>{count > 0 && <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{count}</motion.span>}</AnimatePresence>
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" aria-expanded={menuOpen} className="rounded-full p-2.5 text-navy-700 hover:bg-navy-100 lg:hidden">{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-navy-100 bg-white lg:hidden" aria-label="Mobile">
              <div className="container-x flex flex-col py-3">
                {NAV.map((n, i) => (
                  <motion.div key={n.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <Link href={n.href} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-navy-50">{n.label}</Link>
                  </motion.div>
                ))}
                <Link href="/track" className="rounded-xl px-3 py-3 text-base font-medium hover:bg-navy-50">Track order</Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
      <SearchOverlay />
    </>
  );
}
