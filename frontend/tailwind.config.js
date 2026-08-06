/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff9ff",
          100: "#def2ff",
          200: "#b6e6ff",
          300: "#75d4ff",
          400: "#2cbdfe",
          500: "#06a6ef",
          600: "#0085cc",
          700: "#006aa5",
          800: "#045a88",
          900: "#0a4b71",
        },
        leaf: {
          50: "#f1fbe9",
          100: "#e0f6d1",
          200: "#c2eda8",
          300: "#98df74",
          400: "#6fce4c",
          500: "#4fb42e",
          600: "#3a8f21",
          700: "#2f6e1f",
          800: "#28581e",
          900: "#224b1c",
        },
        money: {
          positive: "#16a34a",
          negative: "#e11d48",
        },
      },
      animation: {
        "float-slow": "float-slow 9s ease-in-out infinite",
        "float-med": "float-med 7s ease-in-out infinite",
        "float-fast": "float-fast 5s ease-in-out infinite",
        "spin-slow": "spin-slow 24s linear infinite",
        "drift": "drift 55s linear infinite",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translate3d(0,0,0) rotate(0deg)" },
          "50%": { transform: "translate3d(0,-26px,0) rotate(4deg)" },
        },
        "float-med": {
          "0%, 100%": { transform: "translate3d(0,0,0) rotate(0deg)" },
          "50%": { transform: "translate3d(16px,-18px,0) rotate(-6deg)" },
        },
        "float-fast": {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(-12px,-14px,0) scale(1.06)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "drift": {
          from: { transform: "translateX(-15%)" },
          to: { transform: "translateX(115vw)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: 0.35, transform: "scale(1)" },
          "50%": { opacity: 0.6, transform: "scale(1.08)" },
        },
      },
    },
  },
  plugins: [],
};
