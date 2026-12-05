const DEFAULT_API_BASE_URL = 'https://myshop-1sp3.onrender.com/api'

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll("'", '&#39;')

const getSiteSettings = async () => {
  const configuredBaseUrl =
    process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
  const apiBaseUrl = configuredBaseUrl.replace(/\/+$/, '').replace(/\/api$/i, '')
  const response = await fetch(`${apiBaseUrl}/api/site-settings`, {
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error(`Site settings request failed with status ${response.status}`)
  }

  const result = await response.json()
  return result.data
}

const isWebUrl = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const getSocialImage = (url) => {
  const uploadPath = '/image/upload/'
  const uploadIndex = url.indexOf(uploadPath)
  if (uploadIndex === -1) return url

  const insertAt = uploadIndex + uploadPath.length
  return `${url.slice(0, insertAt)}c_pad,w_1200,h_630,b_rgb:ffffff,f_jpg,q_auto/${url.slice(insertAt)}`
}

const formatPathSegment = (segment) => {
  try {
    return decodeURIComponent(segment).replace(/[-_]/g, ' ')
  } catch {
    return segment.replace(/[-_]/g, ' ')
  }
}

export default async function handler(request, response) {
  let settings
  try {
    settings = await getSiteSettings()
  } catch (error) {
    console.error('Could not load site settings for social preview:', error)
    settings = {}
  }

  const forwardedHost = request.headers['x-forwarded-host'] || request.headers.host
  const protocol = request.headers['x-forwarded-proto'] || 'https'
  const siteUrl = `${protocol}://${forwardedHost}`
  const requestedPath = Array.isArray(request.query.path)
    ? request.query.path.join('/')
    : request.query.path || ''
  const pageUrl = new URL(`/${requestedPath.replace(/^\/+/, '')}`, siteUrl).toString()
  const siteName = settings.siteName || 'Bismillah Spray Center'
  const title = requestedPath
    ? `${requestedPath.split('/').filter(Boolean).map(formatPathSegment).join(' | ')} | ${siteName}`
    : `${siteName} - Premium Agricultural Solutions in Pakistan`
  const image = isWebUrl(settings.siteLogo)
    ? getSocialImage(settings.siteLogo)
    : `${siteUrl}/og-image.png`
  const description =
    settings.tagline ||
    'Premium agricultural solutions, products, and crop-care services in Pakistan.'
  const escapedTitle = escapeHtml(title)
  const escapedDescription = escapeHtml(description)
  const escapedImage = escapeHtml(image)
  const escapedSiteName = escapeHtml(siteName)
  const escapedPageUrl = escapeHtml(pageUrl)

  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  response.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapedTitle}</title>
    <meta name="description" content="${escapedDescription}">
    <link rel="canonical" href="${escapedPageUrl}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${escapedPageUrl}">
    <meta property="og:title" content="${escapedTitle}">
    <meta property="og:description" content="${escapedDescription}">
    <meta property="og:image" content="${escapedImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${escapedSiteName} logo">
    <meta property="og:site_name" content="${escapedSiteName}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapedTitle}">
    <meta name="twitter:description" content="${escapedDescription}">
    <meta name="twitter:image" content="${escapedImage}">
  </head>
  <body><h1>${escapedTitle}</h1><p>${escapedDescription}</p></body>
</html>`)
}
