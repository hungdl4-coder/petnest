/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0F',
        surface: '#13131A',
        accent: '#7CF5A2',
        danger: '#FF6B6B',
        muted: '#555566',
        foreground: '#F0F0F0',
      },
      fontFamily: {
        heading: ['"Be Vietnam Pro"', 'sans-serif'],
        body:    ['"Be Vietnam Pro"', 'sans-serif'],
        sans:    ['"Be Vietnam Pro"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
