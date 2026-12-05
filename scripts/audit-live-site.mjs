import { writeFile } from 'node:fs/promises'
import { publicPages } from '../src/utils/seoMetadata.js'

// Read-only public-page checks. Never sends authentication, forms, or customer data.
const base = 'https://bismillahspraycenter.vercel.app'
const paths = Object.keys(publicPages)
const sitemapResponse = await fetch(base + '/sitemap.xml', { signal: AbortSignal.timeout(20000) })
if (!sitemapResponse.ok) throw new Error('Sitemap unavailable')
const sitemap = await sitemapResponse.text()
for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(match[1])
  if (url.origin === base && /^\/products\//.test(url.pathname)) paths.push(url.pathname)
}
paths.push('/robots.txt', '/sitemap.xml')
const results = []
for (let i = 0; i < paths.length; i += 3) {
  const batch = await Promise.all(
    paths.slice(i, i + 3).map(async (path) => {
      try {
        const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) })
        const html = await response.text()
        return {
          path,
          status: response.status,
          title: html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1],
          h1Count: (html.match(/<h1\b/gi) || []).length,
          canonical: html.match(/rel="canonical"\s+href="([^"]+)"/i)?.[1],
          description: html.match(/name="description"\s+content="([^"]*)"/i)?.[1],
          securityHeaders: Object.fromEntries(
            [
              'content-security-policy',
              'strict-transport-security',
              'x-content-type-options',
              'x-frame-options',
              'referrer-policy',
            ].map((key) => [key, response.headers.get(key)]),
          ),
        }
      } catch (error) {
        return { path, error: error.message }
      }
    }),
  )
  results.push(...batch)
  for (const result of batch) console.log(`${result.status || 'ERROR'} ${result.path}`)
}
await writeFile(
  new URL('../audit-live-site.json', import.meta.url),
  JSON.stringify({ checkedAt: new Date().toISOString(), base, results }, null, 2) + '\n',
)
