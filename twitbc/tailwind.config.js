/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        dark: {
          900: "#020617",
          800: "#0f172a",
          700: "#1a1d2e",
          600: "#1e293b",
          500: "#334155",
          400: "#475569",
          300: "#64748b",
          200: "#cbd5e1",
          100: "#e2e8f0",
        },
        purple: {
          600: "#8b5cf6",
          500: "#a855f7",
          400: "#c084fc",
        },
      },
      animation: {
        pulse: "pulse 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
