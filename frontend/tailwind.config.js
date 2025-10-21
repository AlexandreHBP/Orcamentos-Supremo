/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7f0',
          100: '#fdebe0',
          200: '#fad2c0',
          300: '#f6b395',
          400: '#f18e5e',
          500: '#ED8132', // Cor principal laranja
          600: '#d66d1f',
          700: '#b85516',
          800: '#964517',
          900: '#7a3a17',
        },
        secondary: {
          900: '#000000', // Preto
          800: '#1a1a1a',
          700: '#333333',
          600: '#4d4d4d',
          500: '#666666',
          400: '#808080',
          300: '#999999',
          200: '#cccccc',
          100: '#e6e6e6',
          50: '#f9f9f9',
        }
      }
    },
  },
  plugins: [],
}