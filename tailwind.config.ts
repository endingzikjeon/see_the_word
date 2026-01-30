import type { Config } from "tailwindcss";

export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./src/**/*.{ts,tsx,js,jsx}",
    "./components/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config;

