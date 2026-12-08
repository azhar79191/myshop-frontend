import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

const readSource = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('catalog sorting has a visible label and every backend-supported option', async () => {
  const [toolbar, page] = await Promise.all([
    readSource('../src/pages/Products/components/ProductsToolbar.jsx'),
    readSource('../src/pages/Products/index.jsx'),
  ])
  assert.match(toolbar, /<label[\s\S]*?<T>Sort by<\/T>[\s\S]*?<select[\s\S]*?id="product-sort"/)
  assert.match(page, /sort=\{filters\.sort\}/)
  for (const value of ['-createdAt', 'createdAt', 'name', '-name', 'sizes.price', '-sizes.price'])
    assert.ok(toolbar.includes(`value="${value}"`), `missing sort option ${value}`)
})

test('media controls retain accessible filter state and loading, empty, and retry affordances', async () => {
  const [gallery, filter, grid, hook] = await Promise.all([
    readSource('../src/pages/Gallery/index.jsx'),
    readSource('../src/pages/Gallery/components/GalleryFilter.jsx'),
    readSource('../src/pages/Gallery/components/GalleryGrid.jsx'),
    readSource('../src/hooks/useGallery.js'),
  ])
  assert.match(gallery, /role="group"[\s\S]*?aria-label="Media type"/)
  assert.match(filter, /aria-pressed=\{isActive\}/)
  assert.match(gallery, /<GalleryGridSkeleton/)
  assert.match(grid, /No media found/)
  assert.match(gallery, /role="alert"/)
  assert.match(gallery, /onClick=\{refreshGallery\}/)
  assert.match(gallery, /<T>Retry<\/T>/)
  assert.match(hook, /galleryFilterMode === 'client'[\s\S]*image\.category/)
  assert.match(hook, /galleryFilterMode === 'server'[\s\S]*filterGallery/)
})
