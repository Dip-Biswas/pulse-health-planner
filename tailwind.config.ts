import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        ink: {
          950: "#06080F",
          900: "#0A0D17",
          850: "#0F1320",
          800: "#141A2A",
          700: "#1C2438",
          600: "#283250",
        },
        accent: {
          green: "#00FF88",
          coral: "#FF6B6B",
          gold: "#FFD166",
          blue: "#5B8DEF",
          purple: "#A78BFA",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(0, 255, 136, 0.45)",
        glowCoral: "0 0 40px -8px rgba(255, 107, 107, 0.45)",
        glass:
          "0 1px 0 rgba(255,255,255,0.06) inset, 0 24px 60px -20px rgba(0,0,0,0.5)",
      },
      backgroundImage: {
        "mesh-dark":
          "radial-gradient(at 12% 8%, rgba(0,255,136,0.18) 0px, transparent 45%), radial-gradient(at 88% 16%, rgba(255,107,107,0.16) 0px, transparent 50%), radial-gradient(at 50% 90%, rgba(91,141,239,0.18) 0px, transparent 55%), radial-gradient(at 80% 80%, rgba(255,209,102,0.10) 0px, transparent 50%)",
        grain:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.18 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(0,255,136,0.45)" },
          "50%": { boxShadow: "0 0 0 12px rgba(0,255,136,0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s ease-out both",
        shimmer: "shimmer 2.2s linear infinite",
        "pulse-soft": "pulse-soft 2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
