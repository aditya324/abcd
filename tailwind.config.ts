import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        lumen: "#ffffeb",
        "lumen-dark": "#e4e4d0",
        vast: "#1a1a1a",
        dawn: "#f0d7ff",
        fathom: "#034f46",
        glow: "#ffa946",
        flare: "#ff6c4c",
        pulse: "#7f1c34",
        signal: "#ffbcf2",
      },
      fontFamily: {
        display: ["var(--font-eb-garamond)", "Georgia", "serif"],
        body: ["var(--font-figtree)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        section: "5rem",
        "section-sm": "2.5rem",
      },
      maxWidth: {
        container: "77.5rem",
      },
      boxShadow: {
        pill: "3px 2px 2px rgba(0,0,0,0.4)",
        tab: "3px 3px 2px rgba(0,0,0,0.4)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "soft-pulse": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.03)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "soft-pulse": "soft-pulse 3s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
