/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#080d1a",
          900: "#0d1424",
          800: "#131d33",
          700: "#1c2a47",
        },
      },
    },
  },
  plugins: [],
};
