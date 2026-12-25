import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rc: {
          black: "#000000",
          "light-black": "#0f0f0f",
          "neutral-dark": "#1a1a17",
          white: "#ffffff",
          "blue-pairing": "#7ec3f7",
          "blue-skies": "#007ad8",
          "dark-blue": "#032c4b",
          "red-pairing": "#ff8f5f",
          peachy: "#ff8f5f",
          "red-hot": "#fe2902",
          orange: "#ff6f00",
          "dark-orange": "#641d14",
          "pink-pairing": "#fda1c5",
          "hot-pink": "#ff5598",
          "dark-pink": "#5b0226",
          "purple-pairing": "#e997f4",
          "light-purple": "#9947b7",
          "witchy-purple": "#813d9a",
          "dark-purple": "#2e093c",
          "hello-yellow": "#ffe71c",
          "real-teal": "#00ddb9",
        },
        // Keep legacy utility tokens mapped for /play game compatibility
        sp: {
          pink: "#ff5598",
          "pink-deep": "#5b0226",
          purple: "#9947b7",
          yellow: "#ffe71c",
          "yellow-edge": "#ffe71c",
          "yellow-shadow": "#000000",
          blue: "#7ec3f7",
          "blue-shadow": "#007ad8",
          cream: "#ffffff",
          beige: "#ffffff",
          ink: "#000000",
        },
        space: {
          navy: "#000015",
          charcoal: "#0f0f0f",
          slate: "#1a1a17",
        },
        lunar: {
          ivory: "#ffffff",
          silver: "#e5e5e5",
          amber: "#ffe71c",
          crimson: "#fe2902",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Impact", "sans-serif"],
        display: ["var(--font-heading)", "system-ui", "sans-serif"],
        technical: ["var(--font-technical)", "system-ui", "sans-serif"],
        orbitron: ["var(--font-technical)", "system-ui", "sans-serif"],
        condensed: ["var(--font-heading)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        fancy: "cubic-bezier(0.87, 0, 0.13, 1)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
