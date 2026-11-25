/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0B1F4B',
        blue: '#2563EB',
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#2563EB',
          800: '#1D4ED8',
        },
        sky: '#F8FAFC',
      },
    },
  },
  plugins: [],
};
