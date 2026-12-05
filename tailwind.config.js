/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--theme-primary-rgb, 26 60 42) / <alpha-value>)',
          50: 'rgb(var(--theme-primary-50-rgb, 19 45 31) / <alpha-value>)',
          100: 'rgb(var(--theme-primary-100-rgb, 21 49 34) / <alpha-value>)',
          200: 'rgb(var(--theme-primary-200-rgb, 23 54 38) / <alpha-value>)',
          300: 'rgb(var(--theme-primary-300-rgb, 25 57 40) / <alpha-value>)',
          400: 'rgb(var(--theme-primary-400-rgb, 25 59 41) / <alpha-value>)',
          500: 'rgb(var(--theme-primary-500-rgb, 37 70 49) / <alpha-value>)',
          600: 'rgb(var(--theme-primary-600-rgb, 72 99 80) / <alpha-value>)',
          700: 'rgb(var(--theme-primary-700-rgb, 129 148 135) / <alpha-value>)',
          800: 'rgb(var(--theme-primary-800-rgb, 209 218 212) / <alpha-value>)',
        },
        gold: {
          DEFAULT: 'rgb(var(--theme-accent-rgb, 233 168 37) / <alpha-value>)',
          50: 'rgb(var(--theme-accent-50-rgb, 255 250 237) / <alpha-value>)',
          100: 'rgb(var(--theme-accent-100-rgb, 254 244 211) / <alpha-value>)',
          200: 'rgb(var(--theme-accent-200-rgb, 249 223 122) / <alpha-value>)',
          300: 'rgb(var(--theme-accent-300-rgb, 242 205 82) / <alpha-value>)',
          400: 'rgb(var(--theme-accent-400-rgb, 238 187 59) / <alpha-value>)',
          500: 'rgb(var(--theme-accent-500-rgb, 233 168 37) / <alpha-value>)',
          600: 'rgb(var(--theme-accent-600-rgb, 198 143 31) / <alpha-value>)',
          700: 'rgb(var(--theme-accent-700-rgb, 163 118 26) / <alpha-value>)',
          800: 'rgb(var(--theme-accent-800-rgb, 128 92 20) / <alpha-value>)',
          900: 'rgb(var(--theme-accent-900-rgb, 93 67 15) / <alpha-value>)',
        },
        forest: 'rgb(var(--theme-primary-rgb, 26 60 42) / <alpha-value>)',
        leaf: 'rgb(var(--theme-primary-300-rgb, 25 57 40) / <alpha-value>)',
        sprout: 'rgb(var(--theme-primary-400-rgb, 25 59 41) / <alpha-value>)',
        soil:   '#7C4A1E',
        cream:  '#FDFAF4',
        wheat:  '#F5E6C8',
        surface: '#FDFAF4',
        'surface-dark': '#243F30',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        urdu: ['Noto Nastaliq Urdu', 'serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-out',
        'slide-up':   'slideUp 0.6s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in':   'scaleIn 0.3s ease-out',
        'spin-slow':  'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'shimmer':    'shimmer 2s infinite',
        'bounce-slow':'bounce 3s infinite',
      },
      keyframes: {
        fadeIn:   { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:  { '0%': { opacity: '0', transform: 'translateY(30px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideDown:{ '0%': { opacity: '0', transform: 'translateY(-20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:  { '0%': { opacity: '0', transform: 'scale(0.95)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        float:    { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-20px)' } },
        shimmer:  { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(100%)' } },
      },
      boxShadow: {
        'gold':       '0 4px 14px 0 rgb(var(--theme-accent-rgb) / 0.38)',
        'gold-lg':    '0 10px 25px -5px rgb(var(--theme-accent-rgb) / 0.40)',
        'green':      '0 4px 14px 0 rgb(var(--theme-primary-rgb) / 0.30)',
        'green-lg':   '0 10px 25px -5px rgb(var(--theme-primary-rgb) / 0.35)',
        'premium':    '0 25px 50px -12px rgb(var(--theme-primary-rgb) / 0.25)',
        'card':       '0 4px 6px -1px rgb(var(--theme-primary-rgb) / 0.08), 0 2px 4px -1px rgb(var(--theme-primary-rgb) / 0.05)',
        'card-hover': '0 20px 25px -5px rgb(var(--theme-primary-rgb) / 0.12), 0 10px 10px -5px rgb(var(--theme-primary-rgb) / 0.06)',
      },
      backgroundImage: {
        'gradient-radial':   'radial-gradient(var(--tw-gradient-stops))',
        'gradient-premium':  'linear-gradient(135deg, rgb(var(--theme-primary-rgb, 26 60 42)) 0%, rgb(var(--theme-primary-300-rgb, 25 57 40)) 50%, rgb(var(--theme-primary-rgb, 26 60 42)) 100%)',
        'gradient-gold':     'linear-gradient(135deg, rgb(var(--theme-accent-rgb, 233 168 37)) 0%, rgb(var(--theme-accent-400-rgb, 238 187 59)) 50%, rgb(var(--theme-accent-rgb, 233 168 37)) 100%)',
        'gradient-leaf':     'linear-gradient(135deg, rgb(var(--theme-primary-300-rgb, 25 57 40)) 0%, rgb(var(--theme-primary-400-rgb, 25 59 41)) 50%, rgb(var(--theme-primary-300-rgb, 25 57 40)) 100%)',
        'gradient-earth':    'linear-gradient(135deg, rgb(var(--theme-primary-rgb, 26 60 42)) 0%, rgb(var(--theme-primary-50-rgb, 19 45 31)) 60%, rgb(var(--theme-primary-rgb, 26 60 42)) 100%)',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      addUtilities({
        '.text-gradient-gold': {
          'background': 'linear-gradient(135deg, rgb(var(--theme-accent-rgb, 233 168 37)) 0%, rgb(var(--theme-accent-400-rgb, 238 187 59)) 50%, rgb(var(--theme-accent-rgb, 233 168 37)) 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip': 'text',
        },
        '.text-gradient-green': {
          'background': 'linear-gradient(135deg, rgb(var(--theme-primary-300-rgb, 25 57 40)) 0%, rgb(var(--theme-primary-400-rgb, 25 59 41)) 50%, rgb(var(--theme-primary-300-rgb, 25 57 40)) 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
          'background-clip': 'text',
        },
        '.border-gradient-gold': {
          'border-image': 'linear-gradient(135deg, rgb(var(--theme-accent-rgb, 233 168 37)), rgb(var(--theme-accent-400-rgb, 238 187 59)), rgb(var(--theme-accent-rgb, 233 168 37))) 1',
        },
        '.bg-texture': {
          'background-image': `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232D6A4F' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        },
      })
    }
  ],
}
