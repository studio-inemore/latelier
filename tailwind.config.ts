import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        creme: "#EBDBCE",
        sable: "#DFC6B4",
        brun: "#7A5540",
        cacao: "#3A2A22",
        terre: "#A8695A",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: { ample: "0.32em" },
    },
  },
  plugins: [],
};
export default config;
