export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'civic-dark': '#0f172a',
        'civic-blue': '#1a2f5f',
        'civic-green': '#22c55e',
        'civic-cyan': '#06b6d4',
        'civic-light': '#f1f5f9',
      },
      backgroundImage: {
        'gradient-civic': 'linear-gradient(135deg, #0f172a 0%, #1a2f5f 50%, #0f4c4c 100%)',
        'gradient-glow': 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan': 'scan 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px rgba(34, 211, 238, 0.3)' },
          '50%': { opacity: '0.8', boxShadow: '0 0 40px rgba(34, 211, 238, 0.6)' },
        },
        scan: {
          '0%': { top: '0' },
          '100%': { top: '100%' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
