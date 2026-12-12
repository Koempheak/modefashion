/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#111110',
          soft: '#2A2925',
          muted: '#6B6862',
        },
        cream: {
          DEFAULT: '#F7F4EF',
          dark: '#EFE9E0',
        },
        sand: {
          DEFAULT: '#E8E1D6',
          dark: '#D8CEBE',
        },
        bronze: {
          DEFAULT: '#9C7C54',
          light: '#C4A67E',
        },
        sale: '#A8332C',
        success: '#3C6E47',
      },
      fontFamily: {
        sans: ['Inter', 'Kantumruy Pro', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Kantumruy Pro', 'Georgia', 'serif'],
        khmer: ['"Kantumruy Pro"', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.22em',
      },
      maxWidth: {
        '8xl': '90rem',
      },
      boxShadow: {
        soft: '0 18px 50px -28px rgba(17, 17, 16, 0.35)',
        card: '0 24px 60px -34px rgba(17, 17, 16, 0.45)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-in-left': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-left': 'slide-in-left 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-down': 'slide-down 0.25s ease-out both',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
