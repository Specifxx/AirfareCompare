import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Deep night-sky surfaces — calm, premium, high-contrast for prices.
        ink: {
          950: "#070a12",
          900: "#0b0e17",
          850: "#10141f",
          800: "#161b29",
          700: "#222a3d",
          600: "#323c56",
        },
        // Sky/jet-stream blue accent over the dark surfaces.
        brand: {
          DEFAULT: "#2f6bff",
          300: "#8fb4ff",
          400: "#5e8dff",
          500: "#3f74ff",
          600: "#1f54e6",
        },
        accent: "#38d0f8", // cyan — prices & highlights
        // Honest semantic colours used by the fair-price gauge & deals.
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#fb7185",
        leaf: "#5ad17a", // carbon / greenest
      },
      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.03), 0 10px 30px rgba(0,0,0,0.40)",
        glow: "0 0 0 1px rgba(47,107,255,0.30), 0 12px 34px rgba(56,208,248,0.16)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
