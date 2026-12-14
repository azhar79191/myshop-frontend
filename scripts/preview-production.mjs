// Local verification harness for the existing Vercel routes and built assets.
// It reads the public API only; it has no database or deployment credentials.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'
import publicPage from '../api/public-page.js'
import productPage from '../api/product-page.js'
import blogPage from '../api/blog-page.js'
import servicePage from '../api/service-page.js'
import sitemap from '../api/sitemap.js'
import security from '../api/security.js'
import notFound from '../api/not-found.js'
import { publicPages } from '../src/utils/seoMetadata.js'

const root = resolve('dist')
const config = JSON.parse(await readFile('vercel.json', 'utf8'))
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
const server = http.createServer(async (request, response) => {
  response.status = (code) => {
    response.statusCode = code
    return response
  }
  response.send = (body) => {
    response.end(body)
    return response
  }
  for (const header of config.headers[0].headers) response.setHeader(header.key, header.value)
  // HSTS is a production HTTPS header; this harness only listens on loopback.
  response.removeHeader('Strict-Transport-Security')
  try {
    const url = new URL(request.url, 'http://localhost')
    const path = decodeURIComponent(url.pathname)
    request.query = Object.fromEntries(
      [...url.searchParams.keys()].map((key) => [
        key,
        url.searchParams.getAll(key).length > 1
          ? url.searchParams.getAll(key)
          : url.searchParams.get(key),
      ]),
    )
    const redirect = config.redirects.find(
      (row) => !row.source.includes(':') && row.source === path,
    )
    if (redirect) {
      response.writeHead(308, { Location: redirect.destination })
      return response.end()
    }
    if (path === '/sitemap.xml') return await sitemap(request, response)
    if (path === '/.well-known/security.txt') return await security(request, response)
    const locale = /^\/ur(?:\/|$)/.test(path) ? 'ur' : 'en'
    const plain = path.replace(/^\/ur(?=\/|$)/, '') || '/'
    if (/^\/blog(?:\/|$)/.test(plain)) {
      request.query.lang = locale
      if (plain === '/blog') request.query.kind = 'index'
      else if (/^\/blog\/category\/[^/]+$/.test(plain)) {
        request.query.kind = 'category'
        request.query.slug = plain.slice('/blog/category/'.length)
      } else if (/^\/blog\/[^/]+$/.test(plain)) {
        request.query.kind = 'article'
        request.query.slug = plain.slice('/blog/'.length)
      } else return await notFound(request, response)
      return await blogPage(request, response)
    }
    if (/^\/services\/[^/]+$/.test(plain)) {
      request.query.lang = locale
      request.query.slug = plain.slice('/services/'.length)
      return await servicePage(request, response)
    }
    if (publicPages[plain]) {
      request.query.route = plain === '/' ? 'home' : plain.slice(1)
      request.query.lang = locale
      return await publicPage(request, response)
    }
    if (/^\/products\/[^/]+$/.test(plain)) {
      request.query.id = plain.slice('/products/'.length)
      request.query.lang = locale
      return await productPage(request, response)
    }
    let file = resolve(root, '.' + path)
    if (!file.startsWith(root + sep)) return await notFound(request, response)
    const info = await stat(file).catch(() => null)
    if (info?.isDirectory()) file = resolve(file, 'index.html')
    const body = await readFile(file).catch(() => null)
    if (!body) return await notFound(request, response)
    response.setHeader(
      'Content-Type',
      (contentTypes[extname(file)] || 'application/octet-stream') +
        (/\.(html|js|css|json|txt)$/.test(file) ? '; charset=utf-8' : ''),
    )
    response.status(200).end(request.method === 'HEAD' ? undefined : body)
  } catch {
    response.status(500).end('Local preview failed')
  }
})
server.listen(Number(process.argv[2]) || 5190, '127.0.0.1', () =>
  console.log('Production route preview: http://127.0.0.1:' + server.address().port),
)
