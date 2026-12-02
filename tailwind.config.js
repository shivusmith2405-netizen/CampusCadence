/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: '#F7F6F2',
          50: '#FAF9F6',
          100: '#F7F6F2',
          200: '#EFECE6',
          300: '#E5E1D7',
        },
        surface: '#FFFFFF',
        border: {
          subtle: '#E5E3DC',
          strong: '#D6D3C8',
        },
        sage: {
          50: '#F2F6F4',
          100: '#E3ECE7',
          200: '#C7D9CE',
          300: '#A4BEB0',
          400: '#6C9383',
          500: '#52776A',
          600: '#3F5E53', // Primary Accent
          700: '#334D44',
          800: '#273B34',
          900: '#1D2C27',
        },
        clay: {
          50: '#FAF0ED',
          100: '#F6DFD7',
          200: '#EBBFB1',
          300: '#DF9E8A',
          500: '#D57C62',
          600: '#C86D51', // Secondary Accent
          700: '#A6563E',
          800: '#83422E',
        },
        charcoal: {
          DEFAULT: '#222524',
          900: '#222524',
          800: '#2E3230',
          700: '#474D4A',
          600: '#666B69',
          500: '#7E8482',
          400: '#A1A7A4',
          300: '#C5CBC8',
          200: '#E2E5E4',
          100: '#F0F2F1',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(34, 37, 36, 0.04), 0 1px 2px -1px rgba(34, 37, 36, 0.04)',
        'card': '0 4px 12px -2px rgba(34, 37, 36, 0.05), 0 2px 6px -1px rgba(34, 37, 36, 0.03)',
        'modal': '0 20px 40px -8px rgba(34, 37, 36, 0.16)',
      }
    },
  },
  plugins: [],
}
