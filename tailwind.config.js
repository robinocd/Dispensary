/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        obsidian: '#0F1110',
        charcoal: '#141416',
        stone: '#1C1C1F',
        warmLed: '#FFE0B2',
        forest: '#1E4335',
      },
    },
  },
  plugins: [],
};
