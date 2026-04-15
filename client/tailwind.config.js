/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['DM Sans', 'sans-serif'], mono: ['DM Mono', 'monospace'], display: ['Syne', 'sans-serif'] },
      colors: {
        brand: { DEFAULT: '#1a1916', light: '#3d3a34' },
        surface: { DEFAULT: '#ffffff', 2: '#f4f3ef', 3: '#eceae4' },
        accent: { green: '#2d6a4f', 'green-light': '#d8f3dc', red: '#c1121f', 'red-light': '#ffe5e7', amber: '#b45309', 'amber-light': '#fef3c7', blue: '#1d4ed8', 'blue-light': '#dbeafe', teal: '#0f766e', 'teal-light': '#ccfbf1' }
      }
    }
  },
  plugins: []
}
