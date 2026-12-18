"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import type { User } from "@/lib/types";
import { Input, Spinner } from "@/components/Ui";
import AuthShell from "./AuthShell";
import { useUI } from "@/store/ui";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"), email: z.string().trim().email("Enter a valid email"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit mobile number").optional().or(z.literal("")),
  password: z.string().min(8, "At least 8 characters").regex(/[A-Za-z]/, "Add a letter").regex(/\d/, "Add a number"), marketingConsent: z.boolean().optional(),
});
export default function RegisterForm() {
  const router = useRouter(); const sp = useSearchParams(); const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [err, setErr] = useState("");
  const onSubmit = async (v: z.infer<typeof schema>) => {
    setErr("");
    try { const { user } = await api.post<{ user: User }>("/auth/register", v); qc.setQueryData(["me"], { user }); qc.invalidateQueries({ queryKey: ["cart"] }); toast("Account created. Welcome!"); router.push(sp.get("next") || "/account"); }
    catch (e) { setErr(errorMessage(e)); }
  };
  return (
    <AuthShell title="Create your account" sub="Faster checkout, order tracking and warranty registration." footer={<>Already have an account? <Link href="/login" className="font-semibold text-brand">Sign in</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Full name" autoComplete="name" {...register("name")} error={errors.name?.message} />
        <Input label="Email" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} />
        <Input label="Mobile (optional)" inputMode="numeric" maxLength={10} autoComplete="tel-national" {...register("phone")} error={errors.phone?.message} />
        <Input label="Password" type="password" autoComplete="new-password" {...register("password")} error={errors.password?.message} hint="8+ characters with a letter and a number" />
        <label className="flex items-start gap-2 text-xs text-navy-500"><input type="checkbox" {...register("marketingConsent")} className="mt-0.5 h-4 w-4 accent-[#FF6B2C]" />Send me product updates and offers (optional).</label>
        {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Create account"}</button>
      </form>
    </AuthShell>
  );
}
