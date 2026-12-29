/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/admin/index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        dd: {
          bg: '#081028',
          card: '#0B1739',
          cardHover: '#0F1E49',
          border: '#1E2D5B',
          muted: '#AEB9E1',
          subtle: '#7E89AC',
          purple: '#CB3CFF',
          cyan: '#00C2FF',
          emerald: '#14CA74',
          rose: '#FF5A65',
          amber: '#FDB52A',
        },
      },
    },
  },
  plugins: [],
}