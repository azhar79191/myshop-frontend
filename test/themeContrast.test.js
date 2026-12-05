import test from 'node:test'
import assert from 'node:assert/strict'
import {
  contrastRatio,
  foregroundFor,
  getThemeContrast,
  normalizeHex,
} from '../src/utils/themeContrast.js'

test('theme text remains readable for pale, dark, and saturated settings', () => {
  for (const primary of [
    '#ffffff',
    '#fff9ed',
    '#000000',
    '#b698a5',
    '#00ff00',
    '#0000ff',
    '#1a3c2a',
  ]) {
    for (const accent of ['#ffffff', '#000000', '#e9a825', '#555566', '#ff00ff']) {
      const tokens = getThemeContrast(primary, accent)
      assert.ok(contrastRatio(tokens['--theme-ink'], '#eef2e8') >= 7)
      assert.ok(contrastRatio(tokens['--theme-muted'], '#eef2e8') >= 4.5)
      assert.ok(contrastRatio(tokens['--theme-accent-ink'], '#eef2e8') >= 4.5)
      assert.ok(contrastRatio(foregroundFor(primary), primary) >= 4.5)
      assert.ok(contrastRatio(foregroundFor(accent), accent) >= 4.5)
    }
  }
})
test('theme colors accept shorthand and safely reject invalid values', () => {
  assert.equal(normalizeHex('#abc'), '#aabbcc')
  assert.equal(normalizeHex('invalid'), '#1a3c2a')
  assert.equal(normalizeHex(null), '#1a3c2a')
})
