"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, Pencil } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Address } from "@/lib/types";
import { Input, Select, Spinner } from "@/components/Ui";
import { INDIAN_STATES } from "@/lib/format";
import { useUI } from "@/store/ui";

const schema = z.object({ label: z.string().max(20).optional(), name: z.string().min(2, "Required"), phone: z.string().regex(/^[6-9]\d{9}$/, "Valid 10 digit mobile"), line1: z.string().min(2, "Required"), line2: z.string().optional(), city: z.string().min(2, "Required"), state: z.string().min(2, "Select state"), pin: z.string().regex(/^[1-9]\d{5}$/, "Valid 6 digit PIN"), isDefault: z.boolean().optional() });
type F = z.infer<typeof schema>;

export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { data, isLoading } = useQuery({ queryKey: ["addresses"], queryFn: () => api.get<Address[]>("/account/addresses") });
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) });
  const open = (a: Address | "new") => { setEditing(a); reset(a === "new" ? { label: "Home" } : (a as F)); };
  const save = useMutation({ mutationFn: (v: F) => (editing && editing !== "new" ? api.put(`/account/addresses/${editing._id}`, v) : api.post("/account/addresses", v)), onSuccess: () => { toast("Address saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["addresses"] }); qc.invalidateQueries({ queryKey: ["me"] }); }, onError: (e) => toast(errorMessage(e), "error") });
  const del = useMutation({ mutationFn: (id: string) => api.del(`/account/addresses/${id}`), onSuccess: () => { qc.invalidateQueries({ queryKey: ["addresses"] }); qc.invalidateQueries({ queryKey: ["me"] }); } });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><h1 className="h-display text-3xl">Addresses</h1><button onClick={() => open("new")} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" />Add address</button></div>
      {isLoading ? <Spinner /> : <ul className="grid gap-4 sm:grid-cols-2">{(data || []).map((a) => <li key={a._id} className="card p-5 text-sm"><div className="flex justify-between"><p className="font-semibold">{a.label} {a.isDefault && <span className="chip ml-1">Default</span>}</p><div className="flex gap-2"><button onClick={() => open(a)} aria-label="Edit"><Pencil className="h-4 w-4 text-navy-400 hover:text-navy-900" /></button><button onClick={() => confirm("Delete this address?") && del.mutate(a._id!)} aria-label="Delete"><Trash2 className="h-4 w-4 text-navy-400 hover:text-red-600" /></button></div></div><p className="mt-2 text-navy-600">{a.name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.pin}<br />{a.phone}</p></li>)}</ul>}
      <AnimatePresence>
        {editing && (
          <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-navy-950/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditing(null)}>
            <motion.form onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit((v) => save.mutate(v))} initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30 }} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6">
              <h2 className="h-display text-xl">{editing === "new" ? "Add address" : "Edit address"}</h2>
              <div className="grid gap-4 sm:grid-cols-2"><Input label="Label" {...register("label")} /><Input label="Full name" {...register("name")} error={errors.name?.message} /></div>
              <Input label="Mobile" inputMode="numeric" maxLength={10} {...register("phone")} error={errors.phone?.message} />
              <Input label="House / building" {...register("line1")} error={errors.line1?.message} /><Input label="Street / area" {...register("line2")} />
              <div className="grid gap-4 sm:grid-cols-3"><Input label="City" {...register("city")} error={errors.city?.message} /><Select label="State" {...register("state")} error={errors.state?.message}><option value="">Select</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select><Input label="PIN" inputMode="numeric" maxLength={6} {...register("pin")} error={errors.pin?.message} /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("isDefault")} className="accent-[#FF6B2C]" />Make default</label>
              <div className="flex gap-3"><button type="button" onClick={() => setEditing(null)} className="btn btn-outline flex-1">Cancel</button><button className="btn btn-primary flex-1" disabled={save.isPending}>{save.isPending ? <Spinner /> : "Save"}</button></div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
