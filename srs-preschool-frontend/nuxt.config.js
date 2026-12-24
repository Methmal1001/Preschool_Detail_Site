export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  srcDir: '.',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource-variable/gabarito/index.css',
    '@fontsource-variable/figtree/index.css',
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
    head: {
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#DDF0FC' }
      ]
    }
  }
})
