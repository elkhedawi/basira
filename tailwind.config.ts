import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 900: "#081420", 800: "#0A1B2E", 700: "#0F2437" },
        blue: { 700: "#17486C", 600: "#1F5B86", 500: "#2A6E9E" },
        sky: { 500: "#3E8FB8" },
        gold: { 600: "#A98A3F", 500: "#C4A052", 300: "#E3CF9B" },
        paper: "#FAF8F4",
        ink: "#10202F",
      },
      fontFamily: {
        kufi: ['"Noto Kufi Arabic"', '"Segoe UI"', "system-ui", "sans-serif"],
        sans: ['"Noto Sans Arabic"', '"Segoe UI"', "Tahoma", "system-ui", "sans-serif"],
        naskh: ['"Noto Naskh Arabic"', "serif"],
      },
      maxWidth: { shell: "1180px" },
      boxShadow: { soft: "0 1px 2px rgba(16,32,47,.04), 0 12px 32px -18px rgba(16,32,47,.25)" },
    },
  },
  plugins: [],
};

export default config;
