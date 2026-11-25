import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: ['glass-effect', 'glass-effect-dark'],
  theme: {
    extend: {
      colors: {
        primary: '#08758d',
        teal: '#08758d',
        navy: '#0a1628',
        gold: '#e8bd68',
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
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        '.glass-effect': {
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        },
        '.glass-effect-dark': {
          backgroundColor: 'rgba(10, 22, 40, 0.76)',
          backdropFilter: 'blur(18px)',
          border: '1px solid rgba(170, 197, 216, 0.15)',
        },
      });
    }),
  ],
};
