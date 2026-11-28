import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        ink: {
          DEFAULT: "#09090b",
          elevated: "#111114",
          surface: "#16161a",
          border: "#2a2a32",
        },
        mist: {
          DEFAULT: "#f4f4f1",
          muted: "#8b8b96",
          faint: "#5c5c68",
        },
        accent: {
          DEFAULT: "#7a93ae",
          soft: "#9bb0c5",
        },
      },
      maxWidth: {
        prose: "42rem",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
