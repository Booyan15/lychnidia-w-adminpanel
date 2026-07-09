import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: "#f7f2e8",
          gold: "#d6a93a",
          amber: "#a46f1d",
          ink: "#1f1a15",
          leaf: "#2f5b4a",
          wine: "#6f1d34",
        },
      },
      boxShadow: {
        soft: "0 18px 50px rgba(31, 26, 21, 0.12)",
      },
    },
  },
  plugins: [forms],
};

export default config;
