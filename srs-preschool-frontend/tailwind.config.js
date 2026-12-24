/**
 * SRS Preschool design tokens. The values live in assets/css/tokens.css, once for day and once for night,
 * so every screen follows the theme without extra classes.
 */
const token = name => `rgb(var(--${name}) / <alpha-value>)`
const scale = (name, steps) => Object.fromEntries(steps.map(step => [step, token(`${name}-${step}`)]))

export default {
  darkMode: 'class',
  content: [
    './components/**/*.vue', './layouts/**/*.vue', './pages/**/*.vue',
    './app.vue', './error.vue', './utils/**/*.js', './composables/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        white: token('white'),
        sky: scale('sky', [50, 100, 200, 300, 400, 500, 600, 700]),
        sun: scale('sun', [50, 100, 200, 300, 400, 600]),
        blush: scale('blush', [50, 100, 200, 300, 400, 600]),
        mint: scale('mint', [50, 100, 200, 300, 400, 600]),
        lav: scale('lav', [50, 100, 200, 300, 400, 600]),
        navy: scale('navy', [400, 500, 700, 800, 900])
      },
      fontFamily: {
        display: ['"Gabarito Variable"', '"Noto Sans Sinhala Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', '"Noto Sans Sinhala Variable"', 'system-ui', 'sans-serif']
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.75rem' },
      boxShadow: {
        soft: '0 2px 4px rgb(10 16 34 / .05), 0 12px 32px -8px rgb(10 16 34 / .12)',
        lift: '0 4px 8px rgb(10 16 34 / .06), 0 28px 56px -16px rgb(10 16 34 / .28)'
      },
      screens: { xs: '420px' }
    }
  }
}
