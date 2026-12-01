/** Semantic color, from the RGB channels declared in src/index.css. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

const tokens = [
  "bg",
  "surface",
  "surface-muted",
  "surface-sunken",
  "border",
  "border-strong",
  "fg",
  "muted",
  "soft",
  "accent",
  "accent-hover",
  "accent-fg",
  "accent-soft",
  "accent-border",
  "brand",
  "brand-hover",
  "brand-fg",
  "brand-soft",
  "brand-border",
  "brand-ink",
  "chrome",
  "chrome-top",
  "chrome-line",
  "chrome-hover",
  "chrome-fg",
  "chrome-muted",
  "chrome-subtle",
  "success",
  "success-soft",
  "success-border",
  "danger",
  "danger-soft",
  "danger-border",
  "warning",
  "warning-soft",
  "warning-border",
  "info",
  "info-soft",
  "info-border",
];

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans Variable"',
          "ui-sans-serif",
          "system-ui",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.25rem",
        "2xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(44 24 16 / 0.04), 0 12px 32px -18px rgb(44 24 16 / 0.18)",
        pop: "0 24px 64px -20px rgb(44 24 16 / 0.4)",
      },
      colors: {
        ...Object.fromEntries(tokens.map((name) => [name, token(name)])),
        ring: "rgb(var(--brand) / 0.45)",
      },
      borderColor: {
        DEFAULT: token("border"),
      },
    },
  },
  plugins: [],
};
