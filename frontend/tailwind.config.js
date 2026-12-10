/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        sky: 'rgb(var(--sky) / <alpha-value>)',
        paper: 'rgb(var(--paper) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        sunk: 'rgb(var(--sunk) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          2: 'rgb(var(--ink-2) / <alpha-value>)',
          3: 'rgb(var(--ink-3) / <alpha-value>)',
        },
        line: 'rgb(var(--line) / <alpha-value>)',
        forest: 'rgb(var(--forest) / <alpha-value>)',
        leaf: 'rgb(var(--leaf) / <alpha-value>)',
        clay: 'rgb(var(--clay) / <alpha-value>)',
        amber: 'rgb(var(--amber) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['Spectral', '"Iowan Old Style"', 'Georgia', 'serif'],
        script: ['"Playwrite US Trad"', 'cursive'],
        mono: ['"DM Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['system-ui', '-apple-system', '"Helvetica Neue"', 'sans-serif'],
      },
      borderRadius: { xl: '14px' },
      boxShadow: {
        lift: '0 1px 2px rgb(27 25 22 / 0.06), 0 18px 40px -18px rgb(27 25 22 / 0.25)',
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        scan: { '0%': { top: '0%' }, '100%': { top: '100%' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.2,.7,.2,1) both',
        scan: 'scan 1.6s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
};
