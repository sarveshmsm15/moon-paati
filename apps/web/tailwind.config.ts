import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sp: {
          pink: "#E61A66",
          "pink-deep": "#CB195B",
          purple: "#AA33FF",
          yellow: "#FFD400",
          "yellow-edge": "#FFE14C",
          "yellow-shadow": "#EB8D00",
          blue: "#C2EFFF",
          "blue-shadow": "#6DBAED",
          cream: "#FFFFF5",
          beige: "#F9F9ED",
          ink: "#212121",
        },
        space: {
          navy: "#000015",
          charcoal: "#100F2C",
          slate: "#151026",
        },
        lunar: {
          ivory: "#FFFFF5",
          silver: "#F9F9ED",
          amber: "#FFD400",
          crimson: "#E61A66",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        orbitron: ["var(--font-display)", "system-ui", "sans-serif"],
        condensed: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
