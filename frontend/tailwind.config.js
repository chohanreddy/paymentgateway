/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          50: "#f1f4f7",
          100: "#e1e8ef",
          200: "#cad6e1",
          300: "#a9bccd",
          400: "#8098ad",
          500: "#59728a",
          600: "#3d566e",
          700: "#26394e",
          800: "#1d2d40",
          900: "#162334",
          950: "#101827",
        },
        indigo: {
          50: "#f8f4ec",
          100: "#f0e7d3",
          200: "#e3d1ad",
          300: "#d3b982",
          400: "#c1a05e",
          500: "#ad8848",
          600: "#8e6e3b",
          700: "#735832",
          800: "#5b472b",
          900: "#463822",
          950: "#302718",
        },
      },
    },
  },
  plugins: [],
}