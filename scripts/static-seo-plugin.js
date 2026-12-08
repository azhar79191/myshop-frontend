import { routeHtml } from '../src/utils/staticSeo.js'
import { siteOrigin, publicPages, structuredData, escapeHtml } from '../src/utils/seoMetadata.js'
import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { guidanceHtml, pageGuidance } from '../src/utils/pageGuidance.js'
import { pageCopy, pageMetadata } from '../src/utils/siteContent.js'

export function staticSeoPlugin() {
  let siteUrl
  return {
    name: 'static-public-page-metadata',
    apply: 'build',
    configResolved(config) {
      siteUrl = config.env.VITE_SITE_URL
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (!index || typeof index.source !== 'string')
          throw new Error('Missing HTML entry for SEO generation')
        const template = index.source
        const origin = siteOrigin(siteUrl)
        const settings = DEFAULT_SITE_SETTINGS
        const copy = pageCopy(settings, '/')
        const metadata = pageMetadata(settings, '/')
        index.source = routeHtml(template, '/', origin, {
          ...metadata,
          settings,
          content: `<main class="public-page-main"><h1>${escapeHtml(copy.heading)}</h1><p>${escapeHtml(copy.intro)}</p>${guidanceHtml(settings, '/', 'en')}</main>`,
          schema: structuredData({
            settings,
            siteUrl: origin,
            canonical: origin + '/',
            ...metadata,
            faqSchema: pageGuidance(settings, '/', 'en').map((row) => ({
              question: row.heading,
              answer: row.body,
            })),
          }),
        })
        const pageLinks = Object.entries(publicPages)
          .map(([path, page]) => `- [${page.title}](${origin}${path}): ${page.description}`)
          .join('\n')
        const fullPageLinks = Object.entries(publicPages)
          .flatMap(([path, page]) => [
            `- [${page.title} — English](${origin}${path})`,
            `- [${page.title} — Urdu](${origin}${path === '/' ? '/ur' : '/ur' + path})`,
          ])
          .join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'llms.txt',
          source:
            '# Bismillah Spray Center\n\n> Agricultural products and crop-care enquiries in Minchinabad, Bahawalnagar, Punjab, Pakistan.\n\n## Website pages\n\n' +
            pageLinks +
            `\n\n## Full page index\n\n[English and Urdu page links](${origin}/llms-full.txt)\n\n## Reading product information\n\nPrices, stock and product suitability must be confirmed with the shop. Follow the manufacturer label. English pages have Urdu alternatives linked in the page metadata.\n`,
        })
        this.emitFile({
          type: 'asset',
          fileName: 'llms-full.txt',
          source:
            '# Bismillah Spray Center — public page index\n\n' +
            'Canonical public pages and their Urdu alternatives. The sitemap lists the current product URLs.\n\n' +
            fullPageLinks +
            `\n\n- [Sitemap](${origin}/sitemap.xml)\n`,
        })
        for (const path of [
          '/quote',
          '/admin/login',
          '/admin/forgot-password',
          '/admin/reset-password',
        ]) {
          this.emitFile({
            type: 'asset',
            fileName: `${path.slice(1)}/index.html`,
            source: routeHtml(template, path, siteUrl),
          })
        }
      },
    },
  }
}
