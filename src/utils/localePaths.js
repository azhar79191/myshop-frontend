export const locales = ['en', 'ur']
export const pathLocale = (path) => path?.match(/^\/(en|ur)(?:[/?#]|$)/)?.[1] || null
export const unlocalizedPath = (path) => path?.replace(/^\/(en|ur)(?=\/|$)/, '') || '/'
export function localizedPath(path, locale = pathLocale(path) || 'en') {
  if (
    typeof path !== 'string' ||
    !path.startsWith('/') ||
    path.startsWith('//') ||
    /^\/(admin|api|assets)([/?#]|$)/.test(path)
  )
    return path
  const plain = path.replace(/^\/(en|ur)(?=\/|\?|#|$)/, '')
  if (/^\/(admin|api|assets)([/?#]|$)/.test(plain)) return plain
  return locale === 'ur' ? '/ur' + (plain === '/' || !plain ? '' : plain) : plain || '/'
}
export function localizedDestination(to, locale) {
  if (typeof to === 'string') return localizedPath(to, pathLocale(to) || locale)
  return to?.pathname
    ? {
        ...to,
        pathname: localizedPath(to.pathname, pathLocale(to.pathname) || locale),
      }
    : to
}
