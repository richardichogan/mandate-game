/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#378ADD', dark: '#185FA5' },
        danger: { DEFAULT: '#E24B4A', dark: '#A32D2D' },
        success: { DEFAULT: '#639922', dark: '#3B6D11' },
        warn: '#BA7517',
        surface: { DEFAULT: '#F5F4F2', secondary: '#ECEAE6' },
        night: { DEFAULT: '#1a1a2e', sub: '#8888aa', text: '#e8e8f0' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      maxWidth: { game: '380px' }
    }
  },
  plugins: []
}
