"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { Input, Spinner } from "@/components/Ui";
import AuthShell from "./AuthShell";

export function ForgotForm() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string }>();
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  return (
    <AuthShell title="Forgot your password?" sub="Enter your email and we will send a reset link." footer={<Link href="/login" className="font-semibold text-brand">Back to sign in</Link>}>
      {msg ? <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{msg}</p> : (
        <form onSubmit={handleSubmit(async (v) => { setErr(""); try { setMsg((await api.post<{ message: string }>("/auth/forgot-password", v)).message); } catch (e) { setErr(errorMessage(e)); } })} className="space-y-4">
          <Input label="Email" type="email" {...register("email", { required: true })} />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Send reset link"}</button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetForm() {
  const sp = useSearchParams(); const token = sp.get("token") || "";
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ password: string }>();
  const [done, setDone] = useState(false); const [err, setErr] = useState("");
  return (
    <AuthShell title="Choose a new password" sub="Use at least 8 characters with a letter and a number.">
      {done ? <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Password updated. <Link href="/login" className="font-semibold underline">Sign in</Link></div> : (
        <form onSubmit={handleSubmit(async (v) => { setErr(""); try { await api.post("/auth/reset-password", { token, password: v.password }); setDone(true); } catch (e) { setErr(errorMessage(e)); } })} className="space-y-4">
          <Input label="New password" type="password" autoComplete="new-password" {...register("password", { required: true, minLength: 8 })} />
          {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
          <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : "Update password"}</button>
        </form>
      )}
    </AuthShell>
  );
}
