import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        /* Rin Layheang style: bold condensed uppercase display face */
        condensed: ["var(--font-condensed)", "Impact", "Arial Narrow", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        /* Editorial Minimal (Rin Layheang concept) — 60-30-10 eye-friendly light theme.
           60% warm off-white surface, 30% greige card, 10% teal + ink + warm yellow accent. */
        arcade: {
          bg: "#FAFAF8",
          card: "#F2F1ED",
          line: "#E3E1DA",
          purple: "#1A1B19",
          cyan: "#0E7C86",
          magenta: "#E9C446",
          green: "#0E7C86",
          dim: "#A8A9A2",
          text: "#1A1B19",
          muted: "#5F625C",
        },
        /* cyan -> teal (links, active states, secondary CTA) */
        cyan: {
          50: "#EAF4F4",
          100: "#CFE6E7",
          200: "#A4D0D3",
          300: "#72B4BA",
          400: "#3F97A0",
          500: "#0E7C86",
          600: "#0B646D",
          700: "#0A5057",
          800: "#0A4046",
          900: "#0B3439",
          950: "#072227",
        },
        /* violet -> warm ink charcoal (headings, primary CTA, nav pill) */
        violet: {
          50: "#F5F5F2",
          100: "#E6E6E1",
          200: "#CECEC7",
          300: "#ADADA4",
          400: "#7A7C74",
          500: "#4E514B",
          600: "#333632",
          700: "#242623",
          800: "#1A1B19",
          900: "#121311",
          950: "#0A0B0A",
        },
        /* emerald -> soft teal (success / unlocked status) */
        emerald: {
          50: "#EAF4F4",
          100: "#CFE6E7",
          200: "#A4D0D3",
          300: "#72B4BA",
          400: "#3F97A0",
          500: "#0E7C86",
          600: "#0B646D",
          700: "#0A5057",
          800: "#0A4046",
          900: "#0B3439",
          950: "#072227",
        },
        /* rose -> warm yellow / sand (badges & secondary highlights) */
        rose: {
          50: "#FDF9E8",
          100: "#FAF0C8",
          200: "#F4E29A",
          300: "#EED266",
          400: "#E9C446",
          500: "#D4AC2A",
          600: "#B48E1E",
          700: "#8F6F18",
          800: "#6E5515",
          900: "#523F11",
          950: "#36290A",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        /* soft layered depth, no neon bloom */
        "neon-purple":
          "0 0 0 1px rgba(26,27,25,0.10), 0 10px 28px -14px rgba(26,27,25,0.14)",
        "neon-cyan":
          "0 0 0 1px rgba(14,124,134,0.16), 0 10px 28px -14px rgba(14,124,134,0.18)",
        "neon-magenta":
          "0 0 0 1px rgba(233,196,70,0.25), 0 10px 28px -14px rgba(180,142,30,0.20)",
        "neon-green":
          "0 0 0 1px rgba(14,124,134,0.16), 0 10px 28px -14px rgba(14,124,134,0.18)",
        "arcade-card":
          "inset 0 1px 0 0 rgba(255,255,255,0.7), 0 12px 34px -18px rgba(26,27,25,0.12)",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          from: { transform: "translateX(-50%)" },
          to: { transform: "translateX(0)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(6%, -4%, 0) scale(1.18)" },
          "66%": { transform: "translate3d(-5%, 5%, 0) scale(0.92)" },
        },
        grain: {
          "0%, 100%": { opacity: "0.045" },
          "50%": { opacity: "0.075" },
        },
        /* arcade extras: a breathing rim, a sweeping scanline, a CRT flicker */
        "neon-pulse": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        "neon-breathe": {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(14,124,134,0.14)" },
          "50%": { boxShadow: "0 0 0 1px rgba(26,27,25,0.22)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "42%": { opacity: "1" },
          "43%": { opacity: "0.35" },
          "45%": { opacity: "1" },
          "78%": { opacity: "1" },
          "79%": { opacity: "0.5" },
          "81%": { opacity: "1" },
        },
        "glitch-jitter": {
          "0%, 100%": { transform: "translate(0, 0)" },
          "20%": { transform: "translate(-7px, 3px)" },
          "40%": { transform: "translate(6px, -4px)" },
          "60%": { transform: "translate(-4px, -2px)" },
          "80%": { transform: "translate(5px, 4px)" },
        },
        "glitch-chroma": {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-14px)" },
          "50%": { transform: "translateX(10px)" },
          "75%": { transform: "translateX(-6px)" },
        },
        "glitch-scan": {
          "0%, 100%": { opacity: "0.15", backgroundPositionY: "0px" },
          "30%": { opacity: "0.7", backgroundPositionY: "6px" },
          "60%": { opacity: "0.25", backgroundPositionY: "-4px" },
        },
        "glitch-flash": {
          "0%, 100%": { opacity: "0" },
          "8%": { opacity: "0.75" },
          "16%": { opacity: "0" },
          "24%": { opacity: "0.55" },
          "32%": { opacity: "0" },
        },
      },
      animation: {
        blink: "blink 1s step-end infinite",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin-slow 14s linear infinite",
        shimmer: "shimmer 2s infinite",
        marquee: "marquee 28s linear infinite",
        "marquee-reverse": "marquee-reverse 28s linear infinite",
        aurora: "aurora 26s ease-in-out infinite",
        grain: "grain 7s ease-in-out infinite",
        "neon-pulse": "neon-pulse 2.6s ease-in-out infinite",
        "neon-breathe": "neon-breathe 4s ease-in-out infinite",
        scanline: "scanline 3.5s linear infinite",
        flicker: "flicker 6s linear infinite",
        "glitch-jitter": "glitch-jitter 0.16s steps(2) infinite",
        "glitch-chroma": "glitch-chroma 0.3s steps(3) infinite",
        "glitch-scan": "glitch-scan 0.24s steps(2) infinite",
        "glitch-flash": "glitch-flash 1.7s steps(1) 1",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
