/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/home.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        surface: '#F8F9FC',
        ink: '#111827',
        muted: '#6B7280',
        brand: { DEFAULT: '#14B8A6', dark: '#0D9488', soft: '#CCFBF1' },
        coral: { DEFAULT: '#FF8A4C', soft: '#FCECE2' },
        lavender: { DEFAULT: '#6366F1', soft: '#E9E7FD' },
        sage: { DEFAULT: '#22C55E', soft: '#EAF6E8' },
      },
    },
  },
  plugins: [],
}