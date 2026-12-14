import { publicPaths } from '../../shared/utils/public-content'

export default defineEventHandler(event => {
  const origin = useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
  const escape = (text: string) => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const entries = publicPaths.map(path => '<url><loc>' + escape(new URL(path, origin).href) + '</loc></url>')
  setResponseHeader(event,'content-type','application/xml; charset=utf-8')
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>'
})
