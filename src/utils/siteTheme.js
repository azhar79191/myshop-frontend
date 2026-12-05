import { getThemeContrast, normalizeHex } from './themeContrast.js'

export const THEME_STORAGE_KEY = 'bsc_theme_v1'

const toRgb = (hex) => {
  const value = hex.replace('#', '')
  return `${parseInt(value.slice(0, 2), 16)} ${parseInt(value.slice(2, 4), 16)} ${parseInt(value.slice(4, 6), 16)}`
}

const mixColors = (hex, target, amount) => {
  const source = hex
    .replace('#', '')
    .match(/.{2}/g)
    .map((value) => parseInt(value, 16))
  const destination = target.match(/.{2}/g).map((value) => parseInt(value, 16))
  return source
    .map((channel, index) =>
      Math.round(channel * (1 - amount) + destination[index] * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
}

const setThemeColor = (root, name, hex) => {
  hex = normalizeHex(hex, name === 'accent' ? '#e9a825' : '#1a3c2a')
  root.style.setProperty(`--theme-${name}-rgb`, toRgb(hex))
  const shades =
    name === 'primary'
      ? {
          50: ['000000', 0.1],
          100: ['ffffff', 0.05],
          200: ['ffffff', 0.2],
          300: ['ffffff', 0.35],
          400: ['ffffff', 0.48],
          500: ['ffffff', 0.63],
          600: ['ffffff', 0.78],
          700: ['ffffff', 0.9],
          800: ['ffffff', 0.97],
        }
      : {
          50: ['ffffff', 0.92],
          100: ['ffffff', 0.8],
          200: ['ffffff', 0.6],
          300: ['ffffff', 0.4],
          400: ['ffffff', 0.2],
          500: ['000000', 0],
          600: ['000000', 0.15],
          700: ['000000', 0.3],
          800: ['000000', 0.45],
          900: ['000000', 0.6],
        }
  Object.entries(shades).forEach(([shade, [target, amount]]) => {
    root.style.setProperty(
      `--theme-${name}-${shade}-rgb`,
      toRgb(`#${mixColors(hex, target, amount)}`),
    )
  })
}

export const readSavedTheme = (storage) => {
  try {
    const cached = JSON.parse(
      (storage || globalThis.localStorage).getItem(THEME_STORAGE_KEY) || 'null',
    )
    if (
      !cached ||
      !/^#[0-9a-f]{6}$/i.test(cached.primary) ||
      !/^#[0-9a-f]{6}$/i.test(cached.accent)
    )
      return null
    return { primary: cached.primary, accent: cached.accent }
  } catch {
    return null
  }
}

export const applySavedTheme = (theme, root = document.documentElement, storage) => {
  const normalized = {
    primary: normalizeHex(theme.primary),
    accent: normalizeHex(theme.accent, '#e9a825'),
  }
  setThemeColor(root, 'primary', normalized.primary)
  setThemeColor(root, 'accent', normalized.accent)
  Object.entries(getThemeContrast(normalized.primary, normalized.accent)).forEach(([key, value]) =>
    root.style.setProperty(key, value),
  )
  const properties = {}
  for (let index = 0; index < root.style.length; index += 1) {
    const key = root.style.item(index)
    if (key.startsWith('--theme-')) properties[key] = root.style.getPropertyValue(key)
  }
  try {
    const targetStorage = storage || globalThis.localStorage
    targetStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ ...normalized, properties }))
  } catch {
    return normalized
  }
  return normalized
}
