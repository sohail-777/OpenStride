import { Star } from "lucide-react";
export default function Stars({ value, size = 14, count }: { value: number; size?: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-navy-200"} />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-navy-400">({count})</span>}
    </span>
  );
}
