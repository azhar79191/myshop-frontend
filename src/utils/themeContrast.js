// WCAG relative luminance and contrast helpers shared by theme generation and tests.
export const normalizeHex = (value, fallback = '#1a3c2a') => {
  if (typeof value !== 'string') return fallback
  if (/^#[\da-f]{3}$/i.test(value)) return `#${[...value.slice(1)].map((c) => c + c).join('')}`
  return /^#[\da-f]{6}$/i.test(value) ? value : fallback
}
const channels = (hex) =>
  normalizeHex(hex)
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16))
export const luminance = (hex) =>
  channels(hex)
    .map((c) => {
      const s = c / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
export const contrastRatio = (a, b) => {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (values[0] + 0.05) / (values[1] + 0.05)
}
export const readableInk = (color, background = '#ffffff', minimum = 4.5) => {
  const source = channels(color)
  for (let step = 0; step <= 100; step++) {
    const candidate = `#${source
      .map((c) =>
        Math.round(c * (1 - step / 100))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`
    if (contrastRatio(candidate, background) >= minimum) return candidate
  }
  return '#000000'
}
export const foregroundFor = (background) =>
  contrastRatio('#ffffff', background) >= contrastRatio('#17251c', background)
    ? '#ffffff'
    : '#17251c'
export const getThemeContrast = (primary, accent) => {
  primary = normalizeHex(primary)
  accent = normalizeHex(accent, '#e9a825')
  return {
    '--theme-ink': readableInk(primary, '#eef2e8', 7),
    '--theme-muted': readableInk(primary, '#eef2e8', 4.5),
    '--theme-accent-ink': readableInk(accent, '#eef2e8', 4.5),
    '--theme-on-primary': foregroundFor(primary),
    '--theme-on-accent': foregroundFor(accent),
  }
}
