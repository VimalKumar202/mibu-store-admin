/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1220",
        muted: "#5b6472",
        brand: "#1e5eff",
        soft: "#f5f7ff"
      }
    },
  },
  plugins: [],
};
