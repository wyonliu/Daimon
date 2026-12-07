import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Quiet-Luxury Champagne Gold
        gold: {
          50: '#FBF8F1',
          100: '#F5EFE0',
          200: '#EADBC0',
          300: '#DFC69B',
          400: '#D4B684',
          500: '#C9A96E',
          600: '#AC8B50',
          700: '#866A38',
          800: '#5E4924',
          900: '#3B2D15',
        },
        // Warm Xuan Paper (宣纸微光)
        xuan: {
          DEFAULT: '#F4EFE6',
          muted: '#C8C1B4',
          dim: '#8E887D',
        },
        // Museum-Grade Obsidian (玄夜黑曜 — zero cheap blue/purple sci-fi tint)
        void: {
          DEFAULT: '#09090B',
          light: '#111114',
          lighter: '#17171C',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', '"Songti SC"', '"Noto Serif TC"', '"Noto Serif SC"', 'serif'],
        serif: ['Georgia', '"Songti SC"', '"Noto Serif TC"', '"Noto Serif SC"', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"PingFang TC"', '"PingFang SC"', '"Noto Sans TC"', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 28s linear infinite',
        'float': 'float 7s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
