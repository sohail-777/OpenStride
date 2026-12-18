"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Footprints, Bike, Dumbbell, Briefcase } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { Spinner } from "@/components/Ui";

type Answers = { activity?: string; headSize?: string; helmet?: boolean; glasses?: boolean; budget?: string };
type Result = { size: string; reasons: string[]; product: Product | null; kit: Product | null };

const STEPS = [
  { key: "activity", q: "What will you use them for most?", opts: [["running", "Running", Footprints], ["cycling", "Cycling", Bike], ["gym", "Gym", Dumbbell], ["commute", "Commuting", Briefcase]] },
  { key: "headSize", q: "How would you describe your head size?", hint: "Under 55 cm around is small. 55–58 cm is medium. Over 58 cm is large.", opts: [["small", "Small"], ["medium", "Medium"], ["large", "Large"]] },
  { key: "gear", q: "Do you wear a helmet or glasses with them?", opts: [["helmet", "Helmet"], ["glasses", "Glasses"], ["both", "Both"], ["none", "Neither"]] },
  { key: "budget", q: "What is your budget?", opts: [["value", "Best value"], ["mid", "Mid-range"], ["premium", "No limit"]] },
] as const;

export default function FitFinderClient() {
  const [step, setStep] = useState(0); const [a, setA] = useState<Answers>({}); const [res, setRes] = useState<Result | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const s = STEPS[step];

  const pick = async (v: string) => {
    const next: Answers = { ...a };
    if (s.key === "gear") { next.helmet = v === "helmet" || v === "both"; next.glasses = v === "glasses" || v === "both"; } else (next as any)[s.key] = v;
    setA(next);
    if (step < STEPS.length - 1) return setStep(step + 1);
    setBusy(true); setErr("");
    try { setRes(await api.post<Result>("/fit-finder", next)); } catch (e) { setErr(errorMessage(e)); } finally { setBusy(false); }
  };
  const reset = () => { setStep(0); setA({}); setRes(null); };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl text-center"><p className="eyebrow">Fit finder</p><h1 className="h-display mt-1 text-4xl">Your perfect fit in four questions</h1><p className="mt-2 text-navy-500">Anonymous and quick. We use your answers only to recommend a size and model.</p></div>
      <div className="mx-auto mt-10 max-w-2xl">
        {!res && <div className="mb-6 flex gap-2" aria-label="Progress">{STEPS.map((_, i) => <motion.span key={i} className="h-1.5 flex-1 rounded-full bg-navy-100" ><motion.span className="block h-full rounded-full bg-accent" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} /></motion.span>)}</div>}
        <AnimatePresence mode="wait">
          {busy ? <motion.div key="busy" className="flex justify-center py-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Spinner className="h-8 w-8" /></motion.div>
          : res ? (
            <motion.div key="res" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="card overflow-hidden"><div className="bg-navy-900 p-6 text-white"><p className="eyebrow">Your recommendation</p><p className="h-display mt-1 text-3xl !text-white">Size: {res.size}</p></div>
                <ul className="space-y-3 p-6">{res.reasons.map((r) => <li key={r} className="flex gap-3 text-sm text-navy-700"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{r}</li>)}</ul></div>
              <div className="grid gap-5 sm:grid-cols-2">{res.product && <ProductCard p={res.product} />}{res.kit && <ProductCard p={res.kit} />}</div>
              <div className="flex justify-center gap-3"><button onClick={reset} className="btn btn-outline"><ArrowLeft className="h-4 w-4" />Start over</button><Link href="/compare" className="btn btn-dark">Compare models</Link></div>
            </motion.div>
          ) : (
            <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
              <h2 className="h-display text-2xl">{s.q}</h2>{"hint" in s && s.hint && <p className="mt-1 text-sm text-navy-400">{s.hint}</p>}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {s.opts.map((o: any) => { const I = o[2]; return (
                  <motion.button key={o[0]} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} onClick={() => pick(o[0])} className="card flex items-center gap-4 p-5 text-left transition hover:border-accent hover:shadow-soft">
                    {I && <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand"><I className="h-5 w-5" /></span>}<span className="font-display text-lg font-semibold">{o[1]}</span><ArrowRight className="ml-auto h-4 w-4 text-navy-300" />
                  </motion.button>); })}
              </div>
              {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
              {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-navy-500"><ArrowLeft className="h-4 w-4" />Back</button>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!res && <div className="mx-auto mt-14 h-40 w-40 opacity-60"><ProductArt art="headphones" color="#C3D0E6" /></div>}
    </div>
  );
}
