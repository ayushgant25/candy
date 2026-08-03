/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#04040d',
          bgCard: 'rgba(10, 10, 25, 0.4)',
          border: 'rgba(255, 255, 255, 0.08)',
          cyan: '#00f0ff',
          purple: '#bc34fa',
          pink: '#ff007f',
          text: '#e2e8f0',
          muted: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        cyber: ['Orbitron', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 6s ease-in-out infinite',
        'float-fast': 'float 4s ease-in-out infinite',
        'pulse-glow-cyan': 'glow-cyan 2s infinite alternate',
        'pulse-glow-purple': 'glow-purple 2s infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        'glow-cyan': {
          '0%': { 'box-shadow': '0 0 5px rgba(0, 240, 255, 0.2), 0 0 10px rgba(0, 240, 255, 0.1)' },
          '100%': { 'box-shadow': '0 0 15px rgba(0, 240, 255, 0.6), 0 0 30px rgba(0, 240, 255, 0.3)' }
        },
        'glow-purple': {
          '0%': { 'box-shadow': '0 0 5px rgba(188, 52, 250, 0.2), 0 0 10px rgba(188, 52, 250, 0.1)' },
          '100%': { 'box-shadow': '0 0 15px rgba(188, 52, 250, 0.6), 0 0 30px rgba(188, 52, 250, 0.3)' }
        }
      }
    },
  },
  plugins: [],
}
