/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Verde mata — cor principal da marca
        primary: {
          50: '#f1f8f2',
          100: '#dcefe0',
          200: '#b9dfc2',
          300: '#8cc79c',
          400: '#5aa872',
          500: '#388b53',
          600: '#276f41',
          700: '#1f5935',
          800: '#1b472c',
          900: '#163a25',
          950: '#0b2015',
        },
        // Fundo creme, lembra papel de feira
        creme: {
          50: '#fdfbf6',
          100: '#f8f3e7',
          200: '#efe5cc',
          300: '#e3d3a9',
        },
        // Destaques: preço e chamadas
        tomate: {
          50: '#fdf1ee',
          100: '#fbe0d9',
          500: '#e2583e',
          600: '#c94329',
          700: '#a63520',
        },
        mel: {
          100: '#fdf0d3',
          400: '#f2b84b',
          600: '#c98a12',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        suave: '0 1px 2px rgba(22,58,37,.04), 0 4px 16px -4px rgba(22,58,37,.08)',
        elevada: '0 2px 4px rgba(22,58,37,.06), 0 16px 32px -8px rgba(22,58,37,.18)',
      },
      keyframes: {
        surgir: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        surgir: 'surgir .35s ease-out both',
      },
    },
  },
  plugins: [],
}
