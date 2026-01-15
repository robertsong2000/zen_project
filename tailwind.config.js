/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zen: {
          ink: {
            50: '#f8f8f8',
            100: '#e8e8e8',
            200: '#d0d0d0',
            300: '#a8a8a8',
            400: '#808080',
            500: '#5a5a5a',
            600: '#3a3a3a',
            700: '#2a2a2a',
            800: '#1a1a1a',
            900: '#0a0a0a',
          },
          vermillion: {
            light: '#e86c5a',
            DEFAULT: '#d4493e',
            dark: '#b83830',
          },
          bamboo: {
            light: '#9eb89e',
            DEFAULT: '#7a9d7a',
            dark: '#5a7d5a',
          },
          paper: {
            light: '#fdfbf7',
            DEFAULT: '#f9f6f0',
            warm: '#f5f2e8',
          },
          gold: {
            light: '#d4af37',
            DEFAULT: '#c5a028',
            dark: '#9d7e1f',
          },
        },
      },
      fontFamily: {
        heading: ['"ZCOOL XiaoWei"', 'serif'],
        body: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(0.95)', opacity: '0.8' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      boxShadow: {
        'zen': '0 4px 20px -2px rgba(0, 0, 0, 0.1)',
        'zen-lg': '0 10px 40px -5px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: [],
}
