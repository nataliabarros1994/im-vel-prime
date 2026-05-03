/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          200: "#bcd9ff",
          300: "#8ec0ff",
          400: "#599eff",
          500: "#357dff",
          600: "#1f5ff0",
          700: "#1a4cd1",
          800: "#1a3fa6",
          900: "#1a3a82",
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};
