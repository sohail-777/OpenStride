"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function usePerms() {
  const q = useQuery({ queryKey: ["admin-perms"], queryFn: () => api.get<{ role: string; permissions: string[] }>("/admin/me/permissions"), staleTime: 5 * 60_000, retry: false });
  const can = (perm: string) => {
    const list = q.data?.permissions || [];
    if (list.includes("*") || list.includes(perm)) return true;
    const [area, action] = perm.split(".");
    return action === "view" && list.includes(`${area}.manage`);
  };
  return { role: q.data?.role, can, loading: q.isLoading };
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="h-display text-2xl sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-navy-500">{sub}</p>}</div>{action}</div>;
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-navy-950/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} initial={{ y: 30, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className={`my-8 w-full ${wide ? "max-w-4xl" : "max-w-xl"} rounded-3xl bg-white p-6 shadow-2xl`}>
            <div className="mb-5 flex items-center justify-between"><h2 className="h-display text-xl">{title}</h2><button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-navy-100"><X className="h-5 w-5" /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: string }) {
  return (
    <div className="card overflow-x-auto"><table className="table-x min-w-[640px]"><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table>{empty && <p className="p-8 text-center text-sm text-navy-400">{empty}</p>}</div>
  );
}
export const Tabs = ({ tabs, value, onChange }: { tabs: [string, string][]; value: string; onChange: (v: string) => void }) => (
  <div className="mb-5 flex gap-1 overflow-x-auto rounded-full bg-navy-50 p-1">{tabs.map(([v, l]) => <button key={v} onClick={() => onChange(v)} className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${value === v ? "text-white" : "text-navy-500"}`}>{value === v && <motion.span layoutId={`tabs-${tabs[0][0]}`} className="absolute inset-0 rounded-full bg-navy-900" />}<span className="relative">{l}</span></button>)}</div>
);
