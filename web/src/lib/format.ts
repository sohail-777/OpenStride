export const inr = (paise: number, opts: { compact?: boolean } = {}) => {
  const v = paise / 100;
  if (opts.compact && v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  return "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};
export const date = (d?: string | Date, withTime = false) => {
  if (!d) return "-";
  return new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
};
export const discountPct = (price: number, mrp?: number | null) => (mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const titleCase = (s: string) => s.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "OpenStride";
export const INDIAN_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
export const STATUS_STYLES: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800", cod_pending: "bg-amber-100 text-amber-800", paid: "bg-sky-100 text-sky-800", processing: "bg-sky-100 text-sky-800", packed: "bg-indigo-100 text-indigo-800",
  shipped: "bg-violet-100 text-violet-800", out_for_delivery: "bg-violet-100 text-violet-800", delivered: "bg-emerald-100 text-emerald-800", cancelled: "bg-slate-200 text-slate-700",
  payment_failed: "bg-red-100 text-red-800", returned: "bg-orange-100 text-orange-800", refunded: "bg-slate-200 text-slate-700",
  requested: "bg-amber-100 text-amber-800", approved: "bg-sky-100 text-sky-800", rejected: "bg-red-100 text-red-800", pickup_scheduled: "bg-indigo-100 text-indigo-800", received: "bg-indigo-100 text-indigo-800", inspected: "bg-violet-100 text-violet-800", replaced: "bg-emerald-100 text-emerald-800", repaired: "bg-emerald-100 text-emerald-800", closed: "bg-slate-200 text-slate-700",
  active: "bg-emerald-100 text-emerald-800", expired: "bg-slate-200 text-slate-700", claimed: "bg-orange-100 text-orange-800", published: "bg-emerald-100 text-emerald-800", pending: "bg-amber-100 text-amber-800", draft: "bg-slate-200 text-slate-700", archived: "bg-slate-200 text-slate-700",
};
