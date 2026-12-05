import { siteOrigin } from '../src/utils/seoMetadata.js'
export function createSecurityHandler({ fetcher = fetch } = {}) {
  return async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }
    const base = siteOrigin(process.env.VITE_SITE_URL)
    let contact = base + '/contact'
    try {
      const endpoint = (
        process.env.API_BASE_URL ||
        process.env.VITE_API_BASE_URL ||
        'https://myshop-1sp3.onrender.com/api'
      ).replace(/\/+$/, '')
      const result = await fetcher(endpoint + '/site-settings', {
        signal: AbortSignal.timeout(4000),
      })
      const value = result.ok && (await result.json()).data?.trust?.securityContact
      if (value && new URL(value).protocol === 'https:') contact = value
    } catch {
      /* Public contact page remains available. */
    }
    response.setHeader('Content-Type', 'text/plain; charset=utf-8')
    response.setHeader('Cache-Control', 'public, s-maxage=300')
    const text = `Contact: ${contact}\nExpires: 2027-05-16T00:00:00.000Z\nCanonical: ${base}/.well-known/security.txt\nPreferred-Languages: en, ur\n`
    return request.method === 'HEAD' ? response.status(200).end() : response.status(200).send(text)
  }
}
export default createSecurityHandler()
