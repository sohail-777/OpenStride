"use client";
import { motion, useInView, useMotionValue, useSpring, type Variants } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, y = 28, className, once = true }: { children: ReactNode; delay?: number; y?: number; className?: string; once?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once, margin: "-80px" }} transition={{ duration: 0.7, delay, ease }} className={className}>
      {children}
    </motion.div>
  );
}

const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const item: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={group} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} className={className}>{children}</motion.div>;
}
export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={item} className={className}>{children}</motion.div>;
}

export function CountUp({ to, suffix = "", prefix = "", duration = 1.6 }: { to: number; suffix?: string; prefix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const inView = useInView(ref, { once: true });
  useEffect(() => { if (inView) mv.set(to); }, [inView, to, mv]);
  useEffect(() => spring.on("change", (v) => { if (ref.current) ref.current.textContent = `${prefix}${Math.round(v).toLocaleString("en-IN")}${suffix}`; }), [spring, prefix, suffix]);
  return <span ref={ref}>{prefix}0{suffix}</span>;
}

export function SectionHead({ eyebrow, title, sub, center = false }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="h-display text-3xl sm:text-4xl">{title}</h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-navy-500">{sub}</p>}
    </Reveal>
  );
}

// Concentric rings that pulse outwards: a visual metaphor for sound travelling through bone.
export function SoundRings({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.span key={i} className="absolute rounded-full border border-accent/40" initial={{ width: 120, height: 120, opacity: 0.7 }} animate={{ width: 520, height: 520, opacity: 0 }} transition={{ duration: 5, repeat: Infinity, delay: i * 1.25, ease: "easeOut" }} />
      ))}
    </div>
  );
}
