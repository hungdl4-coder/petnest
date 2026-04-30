/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FFF8F6',
        surface: '#FFF0EC',
        border: '#F0D8D0',
        accent: '#FF7B5A',
        danger: '#E84040',
        muted: '#A07060',
        foreground: '#3D1A12',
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
