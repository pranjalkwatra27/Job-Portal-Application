/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Pathlit Brand Tokens
        lit: {
          amber: '#FFB020',
          50: '#FFFDF5',
          100: '#FFF8E6',
          200: '#FFEDB8',
          300: '#FFE28A',
          400: '#FFD152',
          500: '#FFB020',
          600: '#E5950A',
          700: '#B87200',
          800: '#8A5300',
          900: '#5C3500',
        },
        navy: {
          950: '#070B16',
          900: '#0B1020',
          850: '#0E152A',
          800: '#131D38',
          700: '#1C2B52',
          600: '#2A3F75',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FFF9F0',
          200: '#FDF2E2',
          300: '#F9E6CD',
        },
        pathTeal: {
          DEFAULT: '#14B8A6',
          50: '#F0FDFA',
          100: '#CCFBF1',
          500: '#14B8A6',
          600: '#0D9488',
        },
        // Backwards compatibility mappings for existing utility classes
        royal: {
          DEFAULT: '#FFB020',
          50: '#FFFDF5',
          100: '#FFF8E6',
          200: '#FFEDB8',
          300: '#FFE28A',
          400: '#FFD152',
          500: '#FFB020',
          600: '#E5950A',
          700: '#B87200',
          800: '#8A5300',
          900: '#0B1020',
          950: '#070B16',
        },
        accent: {
          orange: '#FFB020',
          500: '#FFB020',
        },
        surface: {
          bg: '#0B1020',
          card: '#131D38',
          border: '#1E293B',
          muted: '#94A3B8',
          text: '#F8FAFC',
        }
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'Sora', 'system-ui', 'sans-serif'],
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        'glow-amber': '0 0 25px -4px rgba(255, 176, 32, 0.35)',
        'glow-teal': '0 0 25px -4px rgba(20, 184, 166, 0.35)',
        'lit-card': '0 4px 20px -2px rgba(11, 16, 32, 0.08), 0 2px 6px -1px rgba(11, 16, 32, 0.04)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        glow: 'pulseGlow 3s ease-in-out infinite',
        marquee: 'marquee 35s linear infinite',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
