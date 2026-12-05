import assert from 'node:assert/strict'
import test from 'node:test'
import { imageAtWidth, responsiveImage, heroImageProps } from '../src/utils/responsiveImages.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

test('homepage preload matches responsive hero candidates and skips disabled heroes', () => {
  const settings = {
    heroImage: 'https://images.unsplash.com/photo-test?w=2000',
    homepageSections: [{ id: 'hero', enabled: true }],
  }
  const template = '<!-- seo-head --><!-- /seo-head -->'
  const image = heroImageProps(settings.heroImage)
  const html = routeHtml(template, '/en', 'https://shop.example', {
    title: 'Home',
    description: 'Farm',
    settings,
  })
  assert.ok(html.includes('imagesrcset="' + image.srcSet.replaceAll('&', '&amp;') + '"'))
  assert.ok(html.includes('fetchpriority="high"'))
  assert.equal(new URL(image.src).searchParams.get('q'), '75')
  settings.homepageSections[0].enabled = false
  assert.doesNotMatch(
    routeHtml(template, '/en', 'https://shop.example', {
      title: 'Home',
      description: 'Farm',
      settings,
    }),
    /rel="preload"/,
  )
})

test('provider image URLs use appropriately sized modern formats and preserve crop transforms', () => {
  assert.equal(
    imageAtWidth(
      'https://res.cloudinary.com/shop/image/upload/c_crop,w_2000/v123/folder/image.jpg',
      640,
    ),
    'https://res.cloudinary.com/shop/image/upload/c_crop,w_2000/f_auto,q_auto,c_limit,w_640/v123/folder/image.jpg',
  )
  const image = responsiveImage('https://images.unsplash.com/photo-demo?w=2000&q=90')
  assert.equal(new URL(image.src).searchParams.get('w'), '640')
  assert.match(image.srcSet, /320w/)
  assert.match(image.srcSet, /960w/)
})

test('signed, local, and unrelated image URLs are preserved', () => {
  for (const source of [
    '/photo.png',
    'blob:example',
    'https://example.com/photo.jpg?signature=123',
    'https://res.cloudinary.com/shop/image/upload/s--signature--/v1/image.jpg',
  ]) {
    assert.equal(imageAtWidth(source, 640), source)
    assert.deepEqual(responsiveImage(source), { src: source })
  }
})

test('larger renditions use the original instead of enlarging our thumbnail transform', () => {
  const original = 'https://res.cloudinary.com/shop/image/upload/c_crop,w_2000/v1/seed.jpg'
  const thumbnail = imageAtWidth(original, 320)
  assert.equal(imageAtWidth(thumbnail, 1600), imageAtWidth(original, 1600))
  assert.doesNotMatch(imageAtWidth(thumbnail, 1600), /w_320/)
  assert.match(responsiveImage(original).srcSet, /1600w/)
})

test('already optimized base URLs still expose high-density candidates', () => {
  const source = imageAtWidth('https://images.unsplash.com/photo-test', 640)
  assert.match(responsiveImage(source).srcSet, /1600w/)
})

test('lazy product images expose a crawlable src and responsive candidates before effects run', async () => {
  const result = await build({
    entryPoints: [
      fileURLToPath(new URL('../src/components/common/LazyImage.jsx', import.meta.url)),
    ],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    packages: 'external',
    jsx: 'automatic',
    define: { 'import.meta.env': '{}' },
  })
  const module = { exports: {} }
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(
    createRequire(import.meta.url),
    module,
    module.exports,
  )
  const html = renderToStaticMarkup(
    React.createElement(module.exports.default, {
      src: 'https://res.cloudinary.com/shop/image/upload/v1/seed.jpg',
      alt: 'Seed',
      width: 640,
      height: 640,
      fit: 'contain',
    }),
  )
  assert.match(html, /src="https:\/\/res.cloudinary.com/)
  assert.match(html, /srcSet="/)
  assert.match(html, /loading="lazy"/)
  assert.match(html, /width="640" height="640"/)
  assert.doesNotMatch(html, /data-src=/)
  assert.match(html, /object-fit:contain/)
  assert.doesNotMatch(html, /object-cover/)
})
