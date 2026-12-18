"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

export type Faq = { q: string; a: string };
export default function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-navy-100 rounded-2xl border border-navy-100 bg-white">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy-900" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            {f.q}
            <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="shrink-0 rounded-full bg-navy-100 p-1.5"><Plus className="h-4 w-4" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-navy-600">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
