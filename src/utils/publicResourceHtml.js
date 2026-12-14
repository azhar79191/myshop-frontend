import { escapeHtml } from './seoMetadata.js'
import { localizedPath } from './localePaths.js'
import { contentText } from './siteContent.js'
import { responsiveImage } from './responsiveImages.js'
import { PUBLIC_MEDIA_PAGE_SIZE } from '../data/publicMedia.js'

export function publicResourceHtml(items, kind, settings, locale) {
  const e = (value) => escapeHtml(contentText(value, locale, settings))
  const image = (source, alt) => {
    if (!/^https:\/\//i.test(source || '')) return ''
    const logo = kind === 'brandList'
    const rendition = logo
      ? responsiveImage(source, '160px', [120, 240, 320])
      : responsiveImage(source)
    return `<img src="${escapeHtml(rendition.src)}"${rendition.srcSet ? ` srcset="${escapeHtml(rendition.srcSet)}" sizes="${escapeHtml(rendition.sizes)}"` : ''} alt="${e(alt)}" width="${logo ? 160 : 640}" height="${logo ? 80 : 480}" loading="lazy" decoding="async" style="max-width:100%;height:auto;object-fit:contain">`
  }
  return (
    '<section>' +
    (kind === 'gallery' ? items.slice(0, PUBLIC_MEDIA_PAGE_SIZE) : items)
      .filter((item) => item.isActive !== false)
      .map((item) =>
        kind === 'brandList'
          ? `<article><h2><a href="${localizedPath('/products', locale)}?${escapeHtml(new URLSearchParams({ brand: item.name }).toString())}">${e(item.name)}</a></h2>${image(item.logo, item.name)}${item.description ? `<p>${e(item.description)}</p>` : ''}</article>`
          : kind === 'faqs'
            ? `<article><h2>${e(item.question)}</h2><p>${e(item.answer)}</p></article>`
            : `<figure>${image(item.mediaType === 'video' ? item.poster : item.image, item.title)}<figcaption><h2>${e(item.title)}</h2>${item.description ? `<p>${e(item.description)}</p>` : ''}</figcaption></figure>`,
      )
      .join('') +
    '</section>'
  )
}
