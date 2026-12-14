export default defineEventHandler(event => {
  const origin = useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
  setResponseHeader(event,'content-type','text/plain; charset=utf-8')
  return [
    'User-agent: *', 'Disallow: /login', 'Disallow: /dashboard', 'Disallow: /profile', 'Disallow: /requests',
    'Disallow: /api/', 'Sitemap: ' + new URL('/sitemap.xml', origin).href, '',
  ].join('\n')
})
