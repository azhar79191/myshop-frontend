import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const attribute = (tag, name) =>
  tag?.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] || ''
const decode = (value) =>
  value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
export function inspectHtml(html, url, expectedOrigin = new URL(url).origin) {
  const checks = []
  const record = (name, passed, detail = '') => checks.push({ name, passed, detail })
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0])
  const meta = (name) =>
    attribute(
      metas.find((tag) => attribute(tag, 'name') === name || attribute(tag, 'property') === name),
      'content',
    )
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0])
  const canonical = links.filter((tag) => attribute(tag, 'rel') === 'canonical')
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''
  const noIndex = /noindex/i.test(meta('robots'))
  record('one title', (html.match(/<title\b/gi) || []).length === 1 && Boolean(title.trim()), title)
  record(
    'description',
    meta('description').length >= 50 && meta('description').length <= 200,
    `${meta('description').length} characters`,
  )
  record('one canonical', canonical.length === 1, attribute(canonical[0], 'href'))
  try {
    const actual = new URL(decode(attribute(canonical[0], 'href')))
    const requested = new URL(url)
    record(
      'canonical host and path',
      actual.origin === expectedOrigin && actual.pathname === requested.pathname,
      actual.href,
    )
  } catch {
    record('canonical host and path', false)
  }
  record('one visible heading', (html.match(/<h1\b/gi) || []).length === 1)
  record('one main landmark', (html.match(/<main\b/gi) || []).length === 1)
  record(
    'document language',
    attribute(html.match(/<html\b[^>]*>/i)?.[0], 'lang') ===
      (new URL(url).pathname.startsWith('/ur') ? 'ur' : 'en'),
  )
  record('server navigation and footer', /<header\b/i.test(html) && /<footer\b/i.test(html))
  record(
    'privacy and terms links',
    /href=["'][^"']*\/privacy-policy["']/i.test(html) &&
      /href=["'][^"']*\/terms-and-conditions["']/i.test(html),
  )
  record(
    'skip link and target',
    /href=["']#main-content["']/i.test(html) && /id=["']main-content["']/i.test(html),
  )
  record(
    'share metadata',
    [
      'og:title',
      'og:description',
      'og:url',
      'og:image',
      'og:site_name',
      'og:image:alt',
      'twitter:card',
    ].every((name) => meta(name)),
  )
  record(
    'language alternatives',
    noIndex ||
      ['en-PK', 'ur-PK', 'x-default'].every((lang) =>
        links.some((tag) => attribute(tag, 'hreflang') === lang),
      ),
  )
  const schemaTags = [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ]
  try {
    const schemas = schemaTags.map((match) => JSON.parse(match[1]))
    record('valid structured data', noIndex || schemas.length > 0)
    const serialized = JSON.stringify(schemas)
    record('no loopback schema URLs', !/https?:\/\/(?:localhost|127\.0\.0\.1)/.test(serialized))
  } catch {
    record('valid structured data', false)
  }
  record('server content not hidden at startup', !/app-starting|visibility\s*:\s*hidden/.test(html))
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0])
  record(
    'image alternatives',
    images.every((tag) => /\balt\s*=/.test(tag)),
  )
  return { title, noIndex, checks }
}

export async function auditSite(
  base,
  { output = 'test-artifacts/seo-recheck.json', expectedOrigin = new URL(base).origin } = {},
) {
  const origin = new URL(base).origin
  const report = { checkedAt: new Date().toISOString(), origin, pages: [], assets: [], files: [] }
  const fetchPage = async (path) => {
    const url = new URL(path, origin).href
    const start = performance.now()
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
      const body = await response.text()
      return {
        url,
        status: response.status,
        durationMs: Math.round(performance.now() - start),
        contentType: response.headers.get('content-type'),
        lastModified: response.headers.get('last-modified'),
        challenged: /vercel security checkpoint|verifying your browser/i.test(body),
        body,
      }
    } catch (error) {
      return { url, status: 0, error: error.message, body: '' }
    }
  }
  const sitemap = await fetchPage('/sitemap.xml')
  report.files.push({
    ...sitemap,
    body: undefined,
    urlCount: [...sitemap.body.matchAll(/<loc>/g)].length,
  })
  const paths = [
    ...new Set([
      '/',
      ...[...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
        const url = new URL(decode(match[1]))
        return url.pathname + url.search
      }),
    ]),
  ]
  const assets = new Set()
  for (let offset = 0; offset < paths.length; offset += 3) {
    await Promise.all(
      paths.slice(offset, offset + 3).map(async (path) => {
        const page = await fetchPage(path)
        const inspected = inspectHtml(page.body, page.url, expectedOrigin)
        report.pages.push({ ...page, body: undefined, ...inspected })
        for (const match of page.body.matchAll(
          /(?:src|href)=["']([^"']*\/assets\/[^"']+\.(?:js|css))["']/g,
        )) {
          const url = new URL(decode(match[1]), page.url)
          if (url.origin === origin) assets.add(url.href)
        }
      }),
    )
  }
  for (const path of [
    '/robots.txt',
    '/llms.txt',
    '/.well-known/security.txt',
    '/search-readiness-check-not-found',
  ]) {
    const result = await fetchPage(path)
    report.files.push({ ...result, body: undefined, noIndex: /noindex/.test(result.body) })
  }
  for (const url of assets) {
    const result = await fetchPage(url)
    report.assets.push({ ...result, body: undefined })
  }
  report.summary = {
    pages: report.pages.length,
    non200: report.pages.filter((page) => page.status !== 200).length,
    challenged: [...report.pages, ...report.assets, ...report.files].filter(
      (page) => page.challenged,
    ).length,
    failedChecks: report.pages.reduce(
      (count, page) => count + page.checks.filter((check) => !check.passed).length,
      0,
    ),
    assets: report.assets.length,
    failedAssets: report.assets.filter((asset) => asset.status !== 200).length,
  }
  await mkdir(output.slice(0, output.lastIndexOf('/')) || '.', { recursive: true })
  await writeFile(output, JSON.stringify(report, null, 2))
  return report
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await auditSite(process.argv[2] || 'https://bismillahspraycenter.vercel.app', {
    output: process.argv[3] || 'test-artifacts/seo-recheck.json',
    expectedOrigin:
      process.argv[4] ||
      new URL(process.argv[2] || 'https://bismillahspraycenter.vercel.app').origin,
  })
  console.log(JSON.stringify(report.summary, null, 2))
}
