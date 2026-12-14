export function usePublicSeo(title: string, description: string, path: string, type: 'website' | 'article' = 'website') {
  const { public: config } = useRuntimeConfig()
  const canonical = new URL(path, config.siteUrl || useRequestURL().origin).href
  useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogUrl: canonical, ogType: type, ogLocale: 'ru_RU', ogSiteName: 'WorkFlow' })
  useHead({ link: [{ rel: 'canonical', href: canonical }] })
}
