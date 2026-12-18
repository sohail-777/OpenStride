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

const schema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
export default function LoginForm() {
  const router = useRouter(); const sp = useSearchParams(); const qc = useQueryClient(); const toast = useUI((s) => s.toast);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [err, setErr] = useState("");
  const next = sp.get("next") || "/account";
  const onSubmit = async (v: z.infer<typeof schema>) => {
    setErr("");
    try { const { user } = await api.post<{ user: User }>("/auth/login", v); qc.setQueryData(["me"], { user }); qc.invalidateQueries({ queryKey: ["cart"] }); toast(`Welcome back, ${user.name.split(" ")[0]}!`); router.push(user.role !== "customer" && next === "/account" ? "/admin" : next); }
    catch (e) { setErr(errorMessage(e)); }
  };
  return (
    <AuthShell title="Welcome back" sub="Sign in to track orders, manage devices and check out faster." footer={<>New here? <Link href={`/register${sp.get("next") ? `?next=${sp.get("next")}` : ""}`} className="font-semibold text-brand">Create an account</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} />
        <Input label="Password" type="password" autoComplete="current-password" {...register("password")} error={errors.password?.message} />
        <div className="text-right"><Link href="/forgot-password" className="text-xs font-semibold text-brand">Forgot password?</Link></div>
        {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{err}</p>}
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Sign in"}</button>
      </form>
    </AuthShell>
  );
}
