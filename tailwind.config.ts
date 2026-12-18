import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pulse: {
          bg: "#FAF9F7",
          surface: "#FFFFFF",
          "surface-hover": "#F5F3F0",
          "surface-active": "#EFECEA",
          border: "rgba(0,0,0,0.08)",
          ink: "#111111",
          muted: "#94908A",
          violet: { DEFAULT: "#7C3AED", light: "#8B5CF6", bright: "#A78BFA" },
          orange: { DEFAULT: "#F97316", light: "#FB923C" },
          lime: "#84CC16",
          success: "#22C55E",
          error: "#EF4444",
          cyan: "#22D3EE",
          warning: "#F59E0B",
          blue: "#60A5FA",
          pink: "#F472B6",
        },
      },
      fontFamily: {
        display: ["var(--font-syne)", "system-ui", "sans-serif"],
        body: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-dm-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
