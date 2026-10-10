/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dark-navy base with violet/blue accents.
        navy: {
          950: '#070b1a',
          900: '#0a1024',
          800: '#0f1733',
          700: '#162044',
          600: '#1e2b57',
        },
        accent: {
          violet: '#8b7bff',
          blue: '#5aa0ff',
          cyan: '#49d6e0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.45)',
        glow: '0 0 40px rgba(139, 123, 255, 0.25)',
      },
      backgroundImage: {
        'radial-faint':
          'radial-gradient(circle at 20% 10%, rgba(139,123,255,0.12), transparent 45%), radial-gradient(circle at 85% 20%, rgba(90,160,255,0.10), transparent 40%)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.7' },
          '70%': { transform: 'scale(1.15)', opacity: '0' },
          '100%': { transform: 'scale(1.15)', opacity: '0' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
