/** SRS Preschool design tokens. Change a colour here and it changes everywhere. */
export default {
  content: [
    './components/**/*.vue', './layouts/**/*.vue', './pages/**/*.vue',
    './app.vue', './error.vue', './utils/**/*.js', './composables/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        sky: { 50: '#F2F9FE', 100: '#DDF0FC', 200: '#BFE3F9', 300: '#93CFF3', 400: '#5BB4E8', 500: '#2F97D6', 600: '#1D74AE', 700: '#195C89' },
        sun: { 50: '#FFFBEC', 100: '#FFF4CF', 200: '#FFEAA3', 300: '#FFDC6B', 400: '#FBC93D', 600: '#8A5F00' },
        blush: { 50: '#FFF5F7', 100: '#FFE6ED', 200: '#FFD0DC', 300: '#FFADC2', 400: '#F5839F', 600: '#B93559' },
        mint: { 50: '#F1FBF6', 100: '#DCF5E8', 200: '#BBEAD2', 300: '#8AD8B1', 400: '#50BD8A', 600: '#1C7550' },
        lav: { 50: '#F7F5FE', 100: '#ECE7FC', 200: '#DAD1F8', 300: '#BDAEF0', 400: '#9A85E1', 600: '#644BAC' },
        navy: { 400: '#7E8AAA', 500: '#56638A', 700: '#33426E', 800: '#1F2D54', 900: '#16213F' }
      },
      fontFamily: {
        display: ['"Gabarito Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif']
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.75rem' },
      boxShadow: {
        soft: '0 2px 4px rgb(22 33 63 / .04), 0 12px 32px -8px rgb(22 33 63 / .10)',
        lift: '0 4px 8px rgb(22 33 63 / .05), 0 28px 56px -16px rgb(22 33 63 / .22)'
      },
      screens: { xs: '420px' }
    }
  }
}
