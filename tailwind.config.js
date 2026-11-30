/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#0d1017',
          panel: '#151922',
          panel2: '#1b202c',
          border: '#262d3d',
          active: '#e5484d',
          accent: '#2a5cdb',
          preview: '#22c55e',
          gold: '#eab308'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Montserrat', 'Segoe UI', 'Noto Sans Ethiopic', 'Nyala', 'system-ui', 'sans-serif'],
        ethiopic: ['Noto Sans Ethiopic', 'Nyala', 'Abyssinica SIL', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
