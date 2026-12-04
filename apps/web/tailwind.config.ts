import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        space: {
          navy: "#070B14",
          charcoal: "#111726",
          slate: "#1B2336",
        },
        lunar: {
          ivory: "#F4EFE6",
          silver: "#BDD6E6",
          amber: "#DE8435",
          crimson: "#E40712",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        condensed: ["var(--font-condensed)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
