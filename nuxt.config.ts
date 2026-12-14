export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  runtimeConfig: { public: { siteUrl: '' } },
  routeRules: {
    '/': { noScripts: true },
    '/faq': { noScripts: true },
    '/help': { noScripts: true },
    '/articles/**': { noScripts: true },
    '/dashboard': { headers: { 'cache-control': 'private, no-store' } },
    '/admin': { headers: { 'cache-control': 'private, no-store' } },
    '/profile': { headers: { 'cache-control': 'private, no-store' } },
    '/requests': { headers: { 'cache-control': 'private, no-store' } },
    '/requests/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/**': { headers: { 'cache-control': 'private, no-store' } },
  },
  css: ['~/assets/main.css'],
  typescript: { strict: true },
  app: { head: { htmlAttrs: { lang: 'ru' }, titleTemplate: '%s · WorkFlow' } },
})




