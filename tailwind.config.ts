import type { Config } from "tailwindcss";
import { themeColors, themePlugin } from "./lib/theme/tailwindTheme";

const config: Config = {
  // `dark:` matches the dark theme (set on <html data-theme> by lib/theme). Most styling
  // doesn't need it: colours are theme-aware already (see lib/theme/themes.ts).
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: themeColors(),
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      }
    }
  },
  plugins: [themePlugin]
};

export default config;
