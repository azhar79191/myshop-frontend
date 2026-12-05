import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../src/services/catalogImageService.js', import.meta.url))],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
  packages: 'external',
  define: { 'import.meta.env': '{}' },
})
const module = { exports: {} }
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(
  createRequire(import.meta.url),
  module,
  module.exports,
)
const { prepareCatalogImage } = module.exports

test('new catalog images upload as files and leave hosted URLs in metadata', async () => {
  const data = {
    name: 'Seed',
    image: 'data:image/png;base64,aGVsbG8=',
    imageBase64: 'legacy-copy',
    sizes: [{ size: '1kg', price: 100 }],
  }
  let calls = 0
  const prepared = await prepareCatalogImage(data, 'image', async (endpoint, blob) => {
    calls++
    assert.equal(endpoint, '/site-settings/images')
    assert.equal(blob.type, 'image/png')
    assert.equal(await blob.text(), 'hello')
    return { data: { data: { src: 'https://example.com/seed.png' } } }
  })
  assert.equal(calls, 1)
  assert.equal(prepared.image, 'https://example.com/seed.png')
  assert.equal(prepared.imageBase64, undefined)
  assert.deepEqual(prepared.sizes, data.sizes)
  assert.equal(data.imageBase64, 'legacy-copy', 'Do not mutate the caller’s draft')
})

test('metadata-only edits do not upload, and a failed upload cannot publish image data', async () => {
  const unchanged = { name: 'Seed', image: 'https://example.com/seed.png' }
  assert.equal(
    await prepareCatalogImage(unchanged, 'image', () => assert.fail('Unexpected upload')),
    unchanged,
  )
  await assert.rejects(
    prepareCatalogImage({ logo: 'data:image/png;base64,aGVsbG8=' }, 'logo', async () => ({
      data: { data: {} },
    })),
    /valid URL/,
  )
  await assert.rejects(
    prepareCatalogImage({ logo: 'data:image/png;base64,aGVsbG8=' }, 'logo', async () => {
      throw new Error('Upload failed')
    }),
    /Upload failed/,
  )
})
