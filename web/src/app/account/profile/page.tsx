"use client";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/hooks";
import type { User } from "@/lib/types";
import { Input, Spinner } from "@/components/Ui";
import { useUI } from "@/store/ui";

export default function Page() {
  const { user } = useAuth(); const qc = useQueryClient(); const toast = useUI((s) => s.toast); const router = useRouter();
  const p = useForm({ defaultValues: { name: user?.name || "", phone: user?.phone || "" } });
  const pw = useForm<{ current: string; next: string }>();
  const [perr, setPerr] = useState("");
  return (
    <div className="max-w-xl space-y-8">
      <h1 className="h-display text-3xl">Profile</h1>
      <form onSubmit={p.handleSubmit(async (v) => { try { const r = await api.patch<{ user: User }>("/account/profile", v); qc.setQueryData(["me"], { user: r.user }); toast("Profile updated"); } catch (e) { toast(errorMessage(e), "error"); } })} className="card space-y-4 p-6">
        <Input label="Email" value={user?.email} disabled readOnly /><Input label="Full name" {...p.register("name", { required: true })} /><Input label="Mobile" inputMode="numeric" maxLength={10} {...p.register("phone")} />
        <button className="btn btn-primary" disabled={p.formState.isSubmitting}>{p.formState.isSubmitting ? <Spinner /> : "Save changes"}</button>
      </form>
      <form onSubmit={pw.handleSubmit(async (v) => { setPerr(""); try { await api.post("/account/change-password", v); toast("Password changed"); pw.reset(); } catch (e) { setPerr(errorMessage(e)); } })} className="card space-y-4 p-6">
        <h2 className="h-display text-lg">Change password</h2>
        <Input label="Current password" type="password" {...pw.register("current", { required: true })} /><Input label="New password" type="password" {...pw.register("next", { required: true, minLength: 8 })} hint="8+ characters with a letter and a number" />
        {perr && <p className="text-sm text-red-600" role="alert">{perr}</p>}
        <button className="btn btn-dark" disabled={pw.formState.isSubmitting}>Update password</button>
      </form>
      <button onClick={async () => { await api.post("/auth/logout-all"); qc.setQueryData(["me"], { user: null }); toast("Signed out of all devices"); router.push("/"); }} className="text-sm font-semibold text-red-600">Sign out of all devices</button>
    </div>
  );
}
