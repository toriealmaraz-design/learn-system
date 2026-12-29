/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/landing.html'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        brand: { DEFAULT: '#0D9488', dark: '#0F766E', soft: '#CCFBF1' },
        amber: { DEFAULT: '#F59E0B', soft: '#FEF3C7' },
        slate: { 950: '#0F172A' },
      },
    },
  },
  plugins: [],
}