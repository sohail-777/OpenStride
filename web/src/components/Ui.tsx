"use client";
import clsx from "clsx";
import { Loader2 } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { STATUS_STYLES, titleCase } from "@/lib/format";

export const Spinner = ({ className = "h-4 w-4" }: { className?: string }) => <Loader2 className={clsx("animate-spin", className)} />;

export function Badge({ status, children }: { status?: string; children?: ReactNode }) {
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLES[status || ""] || "bg-navy-100 text-navy-700")}>{children ?? titleCase(status || "")}</span>;
}

type FieldWrap = { label?: string; error?: string; hint?: string; className?: string };
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldWrap>(function Input({ label, error, hint, className, ...p }, ref) {
  return (
    <div className={className}>
      {label && <label className="label" htmlFor={p.id || p.name}>{label}</label>}
      <input ref={ref} id={p.id || p.name} className={clsx("field", error && "field-error")} aria-invalid={!!error} {...p} />
      {error ? <p className="mt-1 text-xs text-red-600" role="alert">{error}</p> : hint ? <p className="mt-1 text-xs text-navy-400">{hint}</p> : null}
    </div>
  );
});
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & FieldWrap>(function Select({ label, error, className, children, ...p }, ref) {
  return (
    <div className={className}>
      {label && <label className="label" htmlFor={p.id || p.name}>{label}</label>}
      <select ref={ref} id={p.id || p.name} className={clsx("field", error && "field-error")} {...p}>{children}</select>
      {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
});
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & FieldWrap>(function Textarea({ label, error, className, ...p }, ref) {
  return (
    <div className={className}>
      {label && <label className="label" htmlFor={p.id || p.name}>{label}</label>}
      <textarea ref={ref} id={p.id || p.name} rows={4} className={clsx("field", error && "field-error")} {...p} />
      {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
});

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 h-16 w-16 rounded-full bg-navy-100" />
      <h3 className="h-display text-lg">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-navy-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const SkeletonCard = () => (
  <div className="card overflow-hidden"><div className="skeleton aspect-[4/3] rounded-none" /><div className="space-y-2 p-4"><div className="skeleton h-4 w-2/3" /><div className="skeleton h-3 w-full" /><div className="skeleton h-5 w-1/3" /></div></div>
);
