export function useSeo({ title, description, image = '/images/og.jpg', noindex = false }) {
  const { siteUrl } = useRuntimeConfig().public
  const route = useRoute()
  const base = siteUrl.replace(/\/$/, '')
  const fullTitle = () => `${toValue(title)} | SRS Preschool`
  const summary = () => toValue(description)
  useSeoMeta({
    title: fullTitle, description: summary, ogTitle: fullTitle, ogDescription: summary, ogType: 'website', ogSiteName: 'SRS Preschool',
    ogUrl: base + route.path, ogImage: base + image, twitterCard: 'summary_large_image', robots: noindex ? 'noindex, nofollow' : 'index, follow'
  })
  useHead({ link: [{ rel: 'canonical', href: base + route.path }] })
}
