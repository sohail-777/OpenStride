"use client";
import { motion } from "framer-motion";
import clsx from "clsx";

type Props = { art?: string; color?: string; className?: string; animated?: boolean };

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

function Headphones({ color, ride, animated }: { color: string; ride?: boolean; animated?: boolean }) {
  const dark = shade(color, -45); const light = shade(color, 55);
  const w = ride ? 9 : 13;
  return (
    <g>
      {/* neck band */}
      <path d="M92 150 C 92 330, 308 330, 308 150" fill="none" stroke={dark} strokeWidth={w + 6} strokeLinecap="round" />
      <path d="M92 150 C 92 330, 308 330, 308 150" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d="M100 190 C 112 300, 288 300, 300 190" fill="none" stroke={light} strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
      {ride && <path d="M120 270 C 160 308, 240 308, 280 270" fill="none" stroke="#FF6B2C" strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round" />}
      {/* temple arms */}
      <path d="M92 150 C 92 100, 110 82, 132 82" fill="none" stroke={dark} strokeWidth={w + 6} strokeLinecap="round" />
      <path d="M92 150 C 92 100, 110 82, 132 82" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d="M308 150 C 308 100, 290 82, 268 82" fill="none" stroke={dark} strokeWidth={w + 6} strokeLinecap="round" />
      <path d="M308 150 C 308 100, 290 82, 268 82" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {/* transducer pods */}
      {[[118, 66], [282, 66]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 26} y={y - 20} width="52" height="40" rx="20" fill={dark} />
          <rect x={x - 22} y={y - 16} width="44" height="32" rx="16" fill={color} />
          <rect x={x - 14} y={y - 8} width="28" height="16" rx="8" fill={shade(color, -20)} />
          <circle cx={x} cy={y} r="3.2" fill={light} />
        </g>
      ))}
      {/* sound waves */}
      {[0, 1, 2].map((k) => (
        <motion.path key={k} d={`M${60 - k * 14} ${46 + k * 4} q -12 20 0 40`} fill="none" stroke="#FF6B2C" strokeWidth="3" strokeLinecap="round"
          initial={{ opacity: 0.2 }} animate={animated ? { opacity: [0.15, 0.9, 0.15] } : { opacity: 0.5 }} transition={{ duration: 2.2, repeat: Infinity, delay: k * 0.3 }} />
      ))}
      {[0, 1, 2].map((k) => (
        <motion.path key={`r${k}`} d={`M${340 + k * 14} ${46 + k * 4} q 12 20 0 40`} fill="none" stroke="#FF6B2C" strokeWidth="3" strokeLinecap="round"
          initial={{ opacity: 0.2 }} animate={animated ? { opacity: [0.15, 0.9, 0.15] } : { opacity: 0.5 }} transition={{ duration: 2.2, repeat: Infinity, delay: k * 0.3 }} />
      ))}
    </g>
  );
}

export default function ProductArt({ art = "headphones", color = "#111827", className, animated = false }: Props) {
  const content = () => {
    switch (art) {
      case "headphones": return <Headphones color={color} animated={animated} />;
      case "headphones-ride": return <Headphones color={color} ride animated={animated} />;
      case "case":
        return (<g><rect x="90" y="120" width="220" height="170" rx="60" fill="#0F1F3A" /><rect x="100" y="130" width="200" height="150" rx="52" fill="#1E3355" /><path d="M100 205 H300" stroke="#0F1F3A" strokeWidth="5" /><rect x="188" y="196" width="24" height="18" rx="6" fill="#FF6B2C" /><path d="M150 170 q50 -20 100 0" fill="none" stroke="#5A97F2" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" /></g>);
      case "cable":
        return (<g><path d="M90 280 C 90 120, 310 340, 310 140" fill="none" stroke="#0F1F3A" strokeWidth="14" strokeLinecap="round" /><path d="M90 280 C 90 120, 310 340, 310 140" fill="none" stroke="#2A4470" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 6" /><rect x="70" y="268" width="40" height="28" rx="8" fill="#FF6B2C" /><circle cx="310" cy="128" r="16" fill="#C3D0E6" stroke="#0F1F3A" strokeWidth="5" /></g>);
      case "armband":
        return (<g><rect x="70" y="150" width="260" height="110" rx="28" fill="#FF6B2C" /><rect x="70" y="190" width="260" height="22" fill="#FFE9DD" /><rect x="70" y="190" width="260" height="22" fill="url(#hatch)" opacity=".55" /><rect x="150" y="168" width="100" height="70" rx="14" fill="#0F1F3A" fillOpacity=".15" stroke="#0F1F3A" strokeOpacity=".3" strokeWidth="3" /><defs><pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="10" fill="#FF6B2C" /></pattern></defs></g>);
      case "earplugs":
        return (<g>{[[150, 190], [250, 190], [200, 250]].map(([x, y], i) => (<g key={i}><ellipse cx={x} cy={y} rx="30" ry="42" fill="#E5E7EB" /><ellipse cx={x - 8} cy={y - 12} rx="9" ry="14" fill="#fff" opacity=".7" /></g>))}</g>);
      case "kit-run":
      case "kit-ride":
        return (
          <g>
            <g transform="translate(-30 -40) scale(.85)"><Headphones color={color} ride={art === "kit-ride"} animated={animated} /></g>
            <g transform="translate(180 210) scale(.5)"><rect x="90" y="120" width="220" height="170" rx="60" fill="#0F1F3A" /><rect x="100" y="130" width="200" height="150" rx="52" fill="#1E3355" /><rect x="188" y="196" width="24" height="18" rx="6" fill="#FF6B2C" /></g>
            <g transform="translate(20 245) scale(.42)"><rect x="70" y="150" width="260" height="110" rx="28" fill="#FF6B2C" /><rect x="70" y="190" width="260" height="22" fill="#FFE9DD" /></g>
          </g>
        );
      default: return <Headphones color={color} animated={animated} />;
    }
  };
  return (
    <svg viewBox="0 0 400 360" className={clsx("h-full w-full", className)} role="img" aria-label="Product illustration">
      {content()}
    </svg>
  );
}
