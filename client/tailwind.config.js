/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  safelist: [
    'text-red-200', 'text-red-400', 'bg-red-800', 'border-red-300', 'ring-red-300', 'bg-red-950/70', 'border-red-600/40', 'hover:bg-red-900',
    'text-emerald-200', 'text-emerald-400', 'bg-emerald-800', 'border-emerald-300', 'ring-emerald-300', 'bg-emerald-950/70', 'border-emerald-600/40', 'hover:bg-emerald-900',
    'text-blue-200', 'text-blue-400', 'bg-blue-800', 'border-blue-300', 'ring-blue-300', 'bg-blue-950/70', 'border-blue-600/40', 'hover:bg-blue-900',
  ],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060913',
          900: '#0b1120',
          800: '#111827',
          700: '#1e293b',
          600: '#334155',
        },
        emergency: {
          critical: '#ef4444',
          high: '#f97316',
          medium: '#eab308',
          low: '#3b82f6',
          resolved: '#10b981',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
      },
      boxShadow: {
        'glow-red': '0 0 20px -5px rgba(239, 68, 68, 0.4)',
        'glow-blue': '0 0 20px -5px rgba(59, 130, 246, 0.4)',
        'glow-emerald': '0 0 20px -5px rgba(16, 185, 129, 0.4)',
      },
    },
  },
  plugins: [],
}
