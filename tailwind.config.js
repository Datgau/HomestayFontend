/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Mushroom Theme Colors
        mushroom: {
          50: '#fef7f0',
          100: '#fdeee0',
          200: '#fad9c1',
          300: '#f6be97',
          400: '#f19a6b',
          500: '#ed7c4a',
          600: '#de6239',
          700: '#b84d31',
          800: '#933f2f',
          900: '#773529',
          950: '#401a14',
        },
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        earth: {
          50: '#faf8f3',
          100: '#f4f0e6',
          200: '#e8ddc7',
          300: '#d9c5a0',
          400: '#c8a876',
          500: '#bc9558',
          600: '#ae844c',
          700: '#916a40',
          800: '#765639',
          900: '#614731',
          950: '#342418',
        }
      },
      fontFamily: {
        'mushroom': ['Comic Neue', 'cursive'],
        'display': ['Fredoka One', 'cursive'],
      },
      animation: {
        'bounce-slow': 'bounce 3s infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'sparkle': 'sparkle 1.5s ease-in-out infinite',
        'mushroom-grow': 'mushroom-grow 0.8s ease-out',
        'leaf-fall': 'leaf-fall 3s ease-in-out infinite',
        'fadeIn': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px #22c55e, 0 0 10px #22c55e, 0 0 15px #22c55e' },
          '100%': { boxShadow: '0 0 10px #22c55e, 0 0 20px #22c55e, 0 0 30px #22c55e' },
        },
        sparkle: {
          '0%, 100%': { opacity: 0, transform: 'scale(0)' },
          '50%': { opacity: 1, transform: 'scale(1)' },
        },
        'mushroom-grow': {
          '0%': { transform: 'scale(0) rotate(-180deg)', opacity: 0 },
          '50%': { transform: 'scale(1.1) rotate(-90deg)', opacity: 0.8 },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: 1 },
        },
        'leaf-fall': {
          '0%': { transform: 'translateY(-100vh) rotate(0deg)', opacity: 1 },
          '100%': { transform: 'translateY(100vh) rotate(360deg)', opacity: 0 },
        },
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(-10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'mushroom-pattern': "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"70\" r=\"15\" fill=\"%23f19a6b\" opacity=\"0.1\"/><path d=\"M35 70 Q50 50 65 70\" fill=\"%2322c55e\" opacity=\"0.1\"/></svg>')",
        'forest-gradient': 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 50%, #86efac 100%)',
        'mushroom-gradient': 'linear-gradient(135deg, #fdeee0 0%, #f6be97 50%, #ed7c4a 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}