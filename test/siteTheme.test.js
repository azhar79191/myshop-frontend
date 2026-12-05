import assert from 'node:assert/strict'
import test from 'node:test'
import { applySavedTheme, readSavedTheme, THEME_STORAGE_KEY } from '../src/utils/siteTheme.js'

test('saved theme restores its complete palette from validated colors', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  }
  const styles = new Map()
  const style = {
    setProperty: (key, value) => styles.set(key, value),
    getPropertyValue: (key) => styles.get(key),
    item: (index) => [...styles.keys()][index],
    get length() {
      return styles.size
    },
  }
  applySavedTheme({ primary: '#49316b', accent: '#e39a26' }, { style }, storage)
  assert.deepEqual(readSavedTheme(storage), { primary: '#49316b', accent: '#e39a26' })
  assert.equal(styles.get('--theme-primary-rgb'), '73 49 107')
  assert.ok(styles.has('--theme-primary-700-rgb'))
  assert.ok(styles.has('--theme-on-primary'))
  styles.clear()
  applySavedTheme(readSavedTheme(storage), { style }, storage)
  assert.equal(styles.get('--theme-primary-rgb'), '73 49 107')
  assert.ok(styles.has('--theme-primary-700-rgb'))
  assert.ok(styles.has('--theme-on-primary'))
})

test('missing, corrupt, or unavailable storage falls back safely', () => {
  for (const value of [null, 'invalid', '{}', '{"primary":"red","accent":"blue"}']) {
    assert.equal(readSavedTheme({ getItem: () => value }), null)
  }
  assert.equal(
    readSavedTheme({
      getItem: () => {
        throw new Error('Storage disabled')
      },
    }),
    null,
  )
  assert.equal(THEME_STORAGE_KEY, 'bsc_theme_v1')
})
