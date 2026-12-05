import { readFile } from 'node:fs/promises'
import { routeHtml } from '../src/utils/staticSeo.js'
import { siteOrigin } from '../src/utils/seoMetadata.js'

export function createNotFoundHandler({
  loadTemplate = () => readFile(new URL('../dist/index.html', import.meta.url), 'utf8'),
} = {}) {
  return async (request, response) => {
    response.setHeader('Content-Type', 'text/html; charset=utf-8')
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Robots-Tag', 'noindex, follow')
    let html
    try {
      html = routeHtml(await loadTemplate(), '/404', siteOrigin(process.env.VITE_SITE_URL), {
        title: 'Page Not Found',
        description: 'The page you are looking for does not exist.',
        noIndex: true,
      })
    } catch {
      html =
        '<!doctype html><html lang="en"><meta name="robots" content="noindex"><title>Page Not Found</title><body><h1>Page Not Found</h1><a href="/">Home</a></body></html>'
    }
    return request.method === 'HEAD' ? response.status(404).end() : response.status(404).send(html)
  }
}
export default createNotFoundHandler()
