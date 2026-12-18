import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 50: "#F3F7FD", 100: "#E6EEFB", 200: "#C3D0E6", 300: "#8FA6C9", 400: "#566F96", 500: "#2A4470", 600: "#1E3355", 700: "#142845", 800: "#0F1F3A", 900: "#0B1F3A", 950: "#07142A" },
        brand: { DEFAULT: "#1F6FEB", 600: "#1B5FCC", 400: "#5A97F2", 100: "#E1ECFD" },
        accent: { DEFAULT: "#FF6B2C", 600: "#E5561A", 100: "#FFE9DD" },
        ink: "#1B2433",
        mist: "#F3F7FD",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Sora", "Manrope", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: { soft: "0 10px 30px -12px rgba(11,31,58,.25)", glow: "0 0 0 6px rgba(255,107,44,.15)" },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
      },
      animation: { float: "float 6s ease-in-out infinite", marquee: "marquee 30s linear infinite" },
    },
  },
  plugins: [],
};
export default config;
