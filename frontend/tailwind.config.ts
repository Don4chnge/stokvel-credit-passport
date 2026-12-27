import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Colours are live CSS variables. Public pages use the defaults in globals.css.
      // Inside the portals they follow the banknote on show, see src/lib/money.ts.
      colors: {
        forest: "rgb(var(--forest) / <alpha-value>)",
        pine: "rgb(var(--pine) / <alpha-value>)",
        ivory: "rgb(var(--ivory) / <alpha-value>)",
        lime: "rgb(var(--lime) / <alpha-value>)",
        copper: "rgb(var(--copper) / <alpha-value>)",
        sage: "rgb(var(--sage) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        deep: "rgb(var(--deep) / <alpha-value>)",
        rose: "rgb(var(--rose) / <alpha-value>)",
      },
      fontFamily: {
        serif: ['"Fraunces Variable"', "Georgia", "serif"],
        sans: ['"Instrument Sans Variable"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        // Classic scale, ratio 4:3 from a 16px base
        xs: ["0.75rem", "1.1rem"], sm: ["0.875rem", "1.35rem"], base: ["1rem", "1.6rem"],
        lg: ["1.125rem", "1.75rem"], xl: ["1.333rem", "1.9rem"], "2xl": ["1.777rem", "2.2rem"],
        "3xl": ["2.369rem", "2.7rem"], "4xl": ["3.157rem", "3.4rem"], "5xl": ["4.209rem", "4.3rem"],
        "6xl": ["5.61rem", "5.5rem"],
      },
      borderRadius: { card: "14px" },
      maxWidth: { page: "76rem" },
    },
  },
  plugins: [],
};
export default config;
