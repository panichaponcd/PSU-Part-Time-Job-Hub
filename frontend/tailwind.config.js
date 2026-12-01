const colors = require('tailwindcss/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Sarabun', 'sans-serif'],
        sans: ['Sarabun', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.84375rem', { lineHeight: '1.25rem' }], // 13.5px (was 12px)
        sm: ['0.9375rem', { lineHeight: '1.45rem' }],  // 15px (was 14px)
        base: ['1.03125rem', { lineHeight: '1.6rem' }], // 16.5px (was 16px)
      },
      colors: {
        // Elevated de-saturated cool slate palette for dark mode panel depth and contrast
        slate: {
          ...colors.slate,
          950: '#0b0f17',
          900: '#20293a', // Elevated lighter surface for dark mode panels (crisp cool slate, no purple cast)
          850: '#263145',
          800: '#2d3a52', // Elevated sub-panels, table headers, and form inputs
          750: '#364560',
          700: '#415170', // Crisp contrast dividers & borders
        },

        // Legacy compatibility
        'psu-blue': {
          light: '#0a5bc4',
          DEFAULT: '#1a3a6b',
          dark: '#0f2347',
        },
        'psu-accent': '#004aad',

        // Stitch Official Design Tokens
        psu: {
          navy: '#1A365D',      // Deep Royal PSU Navy
          dark: '#0F2544',      // Deepest Midnight PSU Blue
          blue: {
            50: '#eef6ff',
            100: '#d9ebff',
            200: '#bcd9ff',
            300: '#8ec0fe',
            400: '#599cfc',
            500: '#3277f7',
            600: '#1b56eb',
            700: '#1441d8',
            800: '#1736ad',
            900: '#193188',
            950: '#0f1f56',
            DEFAULT: '#005EA2', // Stitch Accent vibrant blue
            light: '#00A3E0',   // Stitch Sky blue
            dark: '#0F2544',    // Midnight dark
          },
          accent: {
            DEFAULT: '#004aad',
            light: '#2563eb',
            dark: '#003380',
          },
          light: '#00A3E0',     // Stitch Sky blue / Cyan accent
          surface: '#F8FAFC',   // Light surface
          gold: {
            DEFAULT: '#f59e0b',
            light: '#fbbf24',
            dark: '#d97706',
          }
        },
      },
      boxShadow: {
        'glow': '0 4px 20px -2px rgba(0, 94, 162, 0.35)',
        'card-elevated': '0 10px 30px -5px rgba(15, 37, 68, 0.15)',
        'glass': '0 8px 32px 0 rgba(15, 37, 68, 0.08)',
      },
    },
  },
  plugins: [],
};