/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1e3a5f',
          50: '#eef3f9',
          100: '#d5e2ef',
          200: '#aac6df',
          300: '#7fa9cf',
          400: '#558dbf',
          500: '#2a70af',
          600: '#1e3a5f',
          700: '#172e4c',
          800: '#112339',
          900: '#0a1726',
        },
        accent: {
          amber: '#f59e0b',
          emerald: '#10b981',
          red: '#ef4444',
          blue: '#3b82f6',
        },
      },
    },
  },
  plugins: [],
};
