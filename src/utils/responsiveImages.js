export function imageAtWidth(source, width, quality = 75) {
  if (!source || !Number.isFinite(width)) return source
  const size = Math.max(64, Math.min(2400, Math.round(width)))
  try {
    const url = new URL(source)
    if (url.protocol !== 'https:') return source
    if (url.hostname === 'images.unsplash.com') {
      url.searchParams.set('w', size)
      url.searchParams.set('auto', 'format')
      url.searchParams.set('q', String(Math.max(40, Math.min(90, quality))))
      return url.href
    }
    const marker = '/image/upload/'
    if (
      url.hostname === 'res.cloudinary.com' &&
      url.pathname.includes(marker) &&
      !url.searchParams.has('__cld_token__')
    ) {
      const [prefix, originalAsset] = url.pathname.split(marker)
      // Retarget our own delivery rendition from the original, rather than
      // resizing a previously reduced image. Preserve intentional crop rules.
      const asset = originalAsset
        .split('/')
        .filter((segment) => !/^f_auto,q_auto,c_limit,w_\d+$/.test(segment))
        .join('/')
      if (asset.startsWith('s--')) return source
      const version = asset.search(/(?:^|\/)v\d+\//)
      const at = version < 0 ? 0 : version + (asset[version] === '/' ? 1 : 0)
      url.pathname = `${prefix}${marker}${asset.slice(0, at)}f_auto,q_auto,c_limit,w_${size}/${asset.slice(at)}`
      return url.href
    }
  } catch {
    /* Local assets and blob URLs keep their original URL. */
  }
  return source
}

export function responsiveImage(
  source,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  widths = [320, 640, 960, 1280, 1600],
  quality = 75,
) {
  const src = imageAtWidth(source, 640, quality)
  const candidates = widths.map((width) => ({ width, src: imageAtWidth(source, width, quality) }))
  if (candidates.every((candidate) => candidate.src === source)) return { src: source }
  return {
    src,
    srcSet: candidates.map((candidate) => `${candidate.src} ${candidate.width}w`).join(', '),
    sizes,
  }
}

export const heroImageProps = (source) =>
  responsiveImage(
    source ||
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1400&q=85',
    '(min-width: 1280px) 576px, (min-width: 768px) 46vw, calc(100vw - 32px)',
    [480, 768, 1200, 1600, 1920],
    75,
  )
