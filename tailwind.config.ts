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
        gold: {
          50: "#fbf6e9",
          100: "#f4e6c0",
          300: "#e4c56a",
          400: "#d4af37",
          500: "#c9a227",
          600: "#a8841c",
          800: "#6b5412",
        },
        ink: {
          950: "#070706",
          900: "#0c0b0a",
          800: "#131210",
          700: "#1c1a17",
          600: "#2a2722",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 40px rgba(201, 162, 39, 0.18)",
        lift: "0 24px 60px rgba(0,0,0,0.45)",
      },
      backgroundImage: {
        "gold-sheen":
          "linear-gradient(135deg, #f4e6c0 0%, #d4af37 45%, #8a6a16 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
