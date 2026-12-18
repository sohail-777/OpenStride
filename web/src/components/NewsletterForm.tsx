"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useUI } from "@/store/ui";
import { Spinner } from "./Ui";

export default function NewsletterForm({ dark = false, source = "footer" }: { dark?: boolean; source?: string }) {
  const [email, setEmail] = useState(""); const [consent, setConsent] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const toast = useUI((s) => s.toast);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!consent) return setErr("Please tick the consent box to subscribe.");
    setBusy(true);
    try { const r = await api.post<{ message: string }>("/newsletter", { email, consent: true, source }); toast(r.message); setEmail(""); setConsent(false); }
    catch (e2) { setErr(errorMessage(e2)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="w-full max-w-md" noValidate>
      <div className="flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" aria-label="Email address" className={`field ${dark ? "!border-navy-500 !bg-navy-700 !text-white placeholder:!text-navy-300" : ""}`} />
        <button className="btn btn-primary shrink-0" disabled={busy}>{busy ? <Spinner /> : "Subscribe"}</button>
      </div>
      <label className={`mt-3 flex items-start gap-2 text-xs ${dark ? "text-navy-300" : "text-navy-500"}`}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#FF6B2C]" />
        I agree to receive product updates and offers. I can unsubscribe at any time.
      </label>
      {err && <p className="mt-2 text-xs text-red-500" role="alert">{err}</p>}
    </form>
  );
}
