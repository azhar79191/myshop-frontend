export function faviconUrl(source) {
  if (!source) return '/favicon.svg'
  try {
    const url = new URL(source)
    if (url.protocol !== 'https:') return '/favicon.svg'
    const marker = '/image/upload/'
    if (
      url.hostname === 'res.cloudinary.com' &&
      url.pathname.includes(marker) &&
      !url.searchParams.has('__cld_token__')
    ) {
      const [prefix, asset] = url.pathname.split(marker)
      if (!asset.startsWith('s--'))
        url.pathname = `${prefix}${marker}c_pad,w_64,h_64,b_transparent,f_png/${asset}`
    }
    return url.href
  } catch {
    return '/favicon.svg'
  }
}

export function applySiteFavicon(document, source) {
  let link = document.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = faviconUrl(source)
  // Let the response declare the uploaded image's format.
  link.removeAttribute('type')
  link.removeAttribute('sizes')
}
