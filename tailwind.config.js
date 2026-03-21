/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/renderer/index.html",
    "./src/renderer/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'oaki-red': '#e62020',
        'oaki-sidebar': '#111827',
        'oaki-bg': '#f3f4f6',
      }
    },
  },
  plugins: [],
}