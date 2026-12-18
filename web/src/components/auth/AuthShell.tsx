"use client";
import { motion } from "framer-motion";
import ProductArt from "@/components/ProductArt";
import { SoundRings } from "@/components/Motion";
import type { ReactNode } from "react";

export default function AuthShell({ title, sub, children, footer }: { title: string; sub: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-110px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(31,111,235,.35),transparent)]" />
        <SoundRings />
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="absolute inset-0 flex items-center justify-center p-16"><div className="h-full max-h-[420px] w-full animate-float"><ProductArt art="headphones" color="#FF6B2C" animated /></div></motion.div>
        <div className="absolute bottom-10 left-10 right-10 text-white"><p className="font-display text-2xl font-bold">Hear the music. Hear the road.</p><p className="mt-1 text-sm text-navy-200">Join thousands of runners and cyclists staying aware.</p></div>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <h1 className="h-display text-3xl">{title}</h1><p className="mt-2 text-sm text-navy-500">{sub}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-navy-500">{footer}</div>}
        </motion.div>
      </div>
    </div>
  );
}
