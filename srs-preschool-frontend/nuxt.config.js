export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  srcDir: '.',
  buildDir: process.env.SRS_BUILD_DIR || '.nuxt', // lets a build run beside the dev server
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource-variable/gabarito/index.css',
    '@fontsource-variable/figtree/index.css',
    '@fontsource-variable/noto-sans-sinhala/index.css',
    '~/assets/css/tokens.css',
    '~/assets/css/main.css'
  ],
  tailwindcss: { cssPath: false, viewer: false },
  postcss: { plugins: { tailwindcss: {}, autoprefixer: {} } },
  runtimeConfig: {
    public: {
      siteUrl: 'http://localhost:3000' // override with NUXT_PUBLIC_SITE_URL
    }
  },
  // Public pages are server-rendered for SEO. Private areas render in the browser only,
  // so personal information is never part of server-generated HTML.
  routeRules: {
    '/portal/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/admin/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/workbench/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex' } },
    '/admissions/apply': { ssr: false }, '/admissions/status': { ssr: false },
    '/register': { redirect: '/login' }, '/portal/calendar': { redirect: '/portal' }, '/portal/welcome': { redirect: '/portal' },
    '/images/**': { headers: { 'Cache-Control': 'public, max-age=604800' } },
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Frame-Options': 'SAMEORIGIN'
      }
    }
  },
  nitro: { compressPublicAssets: true },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      // Sets day or night before the first paint, so the page never flashes the wrong theme.
      script: [{ innerHTML: "(function(){var m=(document.cookie.match(/(?:^|; )srs_theme=(\\w+)/)||[])[1],d=new Date(),t=d.getHours()*60+d.getMinutes();document.documentElement.classList.toggle('dark',m==='dark'||(m!=='light'&&(t<390||t>=1020)))})()", tagPosition: 'head' }],
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#DDF0FC' }
      ]
    }
  }
})
