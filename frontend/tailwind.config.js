/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff9f3",
          100: "#d8f1e3",
          200: "#b3e3ca",
          300: "#83cda8",
          400: "#51b283",
          500: "#32966a",
          600: "#227a56",
          700: "#1c6147",
          800: "#194e3a",
          900: "#144031",
        },
        leaf: {
          50: "#f6fbf3",
          100: "#e8f6e2",
          200: "#d0ebc6",
          300: "#aedba0",
          400: "#85c474",
          500: "#65ac52",
          600: "#4c8c3e",
          700: "#3e6f34",
          800: "#34592d",
          900: "#2b4a26",
        },
        money: {
          positive: "#15803d",
          negative: "#e11d48",
        },
      },
    },
  },
  plugins: [],
};
