"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Mail, Clock, MapPin, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { Input, Select, Textarea, Spinner } from "@/components/Ui";
import { Reveal } from "@/components/Motion";

const schema = z.object({ name: z.string().trim().min(2, "Please enter your name"), email: z.string().trim().email("Enter a valid email"), topic: z.enum(["general", "order", "warranty", "returns", "fit", "business"]), message: z.string().trim().min(10, "Please write a few more words") });
type F = z.infer<typeof schema>;

export default function ContactClient() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { topic: "general" } });
  const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const onSubmit = async (v: F) => { setErr(""); try { await api.post("/contact", v); setDone(true); reset(); } catch (e) { setErr(errorMessage(e)); } };
  return (
    <div className="container-x grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr]">
      <Reveal>
        <p className="eyebrow">Contact</p><h1 className="h-display mt-1 text-4xl">We are happy to help</h1>
        <p className="mt-3 max-w-md text-navy-500">Ask about fit, orders, warranty claims or business orders. We reply within 24 hours.</p>
        <ul className="mt-8 space-y-5 text-sm">
          {[[Mail, "Email", "support@openstride.in"], [Clock, "Support hours", "Mon–Sat, 9:00–18:00 IST"], [MapPin, "Grievance officer", "grievance@openstride.in"]].map(([I, t, v]: any) => <li key={t} className="flex gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand"><I className="h-5 w-5" /></span><div><p className="font-semibold">{t}</p><p className="text-navy-500">{v}</p></div></li>)}
        </ul>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="card p-6 sm:p-8">
          {done ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-10 text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" /><h2 className="h-display mt-4 text-2xl">Message sent</h2><p className="mt-2 text-sm text-navy-500">Thank you! We will get back to you within 24 hours.</p><button onClick={() => setDone(false)} className="btn btn-outline mt-6">Send another</button></motion.div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2"><Input label="Name" {...register("name")} error={errors.name?.message} autoComplete="name" /><Input label="Email" type="email" {...register("email")} error={errors.email?.message} autoComplete="email" /></div>
              <Select label="Topic" {...register("topic")}>{[["general", "General question"], ["order", "My order"], ["warranty", "Warranty"], ["returns", "Returns"], ["fit", "Fit & sizing"], ["business", "Business / bulk"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
              <Textarea label="Message" {...register("message")} error={errors.message?.message} />
              {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
              <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Send message"}</button>
            </form>
          )}
        </div>
      </Reveal>
    </div>
  );
}
