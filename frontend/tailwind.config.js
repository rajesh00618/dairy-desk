/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f7ff",
          100: "#e0eeff",
          200: "#b9dbff",
          300: "#84c2ff",
          400: "#4da3fb",
          500: "#1f86ee",
          600: "#0b6bd6",
          700: "#0756ae",
          800: "#0b498f",
          900: "#0e3e76",
        },
        cream: {
          50: "#fbf9f3",
          100: "#f5efe1",
          200: "#e9dfc8",
          300: "#dcc9a4",
          400: "#cbae7c",
          500: "#bf965e",
          600: "#a87b4b",
          700: "#8b623e",
          800: "#715038",
          900: "#5c4330",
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
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
