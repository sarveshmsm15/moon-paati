import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        space: {
          navy: "#000015",
          charcoal: "#100F2C",
          slate: "#151026",
        },
        lunar: {
          ivory: "#FFFFFF",
          silver: "#EAE8ED",
          amber: "#FCD052",
          crimson: "#D91F40",
        },
        ev2: {
          white: "#FFFFFF",
          dark: "#100F2C",
          black: "#000000",
          abyss: "#000015",
          gray: "#EAE8ED",
          "dark-gray": "#7F7A85",
          red: "#D91F40",
          "red-hover": "#A31730",
          secondary: "#8840E6",
          primary: "#1DE29B",
          bg1: "#0C071D",
          bg2: "#151026",
        },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        orbitron: ["var(--font-orbitron)", "sans-serif"],
        condensed: ["var(--font-orbitron)", "sans-serif"],
        sans: ["var(--font-roboto)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
