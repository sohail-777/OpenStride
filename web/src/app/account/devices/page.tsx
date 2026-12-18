"use client";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import type { Warranty } from "@/lib/types";
import { Badge, EmptyState, Input, Spinner } from "@/components/Ui";
import { date } from "@/lib/format";
import { useUI } from "@/store/ui";

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { data, isLoading } = useQuery({ queryKey: ["devices"], queryFn: () => api.get<Warranty[]>("/account/devices") });
  const { register, handleSubmit, reset } = useForm<{ serialNo: string; orderNumber: string }>();
  const m = useMutation({ mutationFn: (v: { serialNo: string; orderNumber: string }) => api.post("/account/warranty/register", { serialNo: v.serialNo, orderNumber: v.orderNumber || undefined }), onSuccess: () => { toast("Device registered"); reset(); qc.invalidateQueries({ queryKey: ["devices"] }); }, onError: (e) => toast(errorMessage(e), "error") });
  const left = (w: Warranty) => Math.max(0, Math.ceil((new Date(w.endDate).getTime() - Date.now()) / 86400000));
  return (
    <div className="space-y-8">
      <div><h1 className="h-display text-3xl">My devices</h1><p className="mt-1 text-sm text-navy-500">Warranty starts on the delivery date. Register a serial number to link it to your account.</p></div>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="card grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><Input label="Serial number" placeholder="OS26-ABCD-EFGH" {...register("serialNo", { required: true })} /><Input label="Order number (if bought as guest)" placeholder="OS-20261201-0001" {...register("orderNumber")} /><button className="btn btn-primary" disabled={m.isPending}>{m.isPending ? <Spinner /> : "Register"}</button></form>
      {isLoading ? <Spinner className="h-6 w-6" /> : !data?.length ? <EmptyState title="No registered devices" text="Your devices appear automatically after delivery." /> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((w, i) => (
            <motion.li key={w._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-5">
              <div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><ShieldCheck className="h-5 w-5" /></span><Badge status={w.status} /></div>
              <p className="mt-3 font-display font-semibold">{w.productName}</p><p className="text-xs text-navy-500">Serial {w.serialNo}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-navy-100"><div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (left(w) / 365) * 100)}%` }} /></div>
              <p className="mt-2 text-xs text-navy-500">{w.status === "expired" ? "Expired" : `${left(w)} days left`} · until {date(w.endDate)}</p>
              {w.status === "active" && <Link href="/account/returns" className="mt-3 inline-block text-sm font-semibold text-brand">Make a claim</Link>}
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
