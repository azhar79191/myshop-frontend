import assert from 'node:assert/strict'
import test from 'node:test'
import { hasAuthorizationHeader, isCacheableGet } from '../src/api/cachePolicy.js'

test('only public GET requests are cacheable', () => {
  assert.equal(isCacheableGet({ method: 'get', url: '/products', headers: {} }), true)
  assert.equal(isCacheableGet({ method: 'POST', headers: {} }), false)
  assert.equal(isCacheableGet({ method: 'get', _skipCache: true, headers: {} }), false)
})

test('private and unknown endpoints never enter the application cache', () => {
  for (const url of [
    '/auth/me',
    '/contact',
    '/service-requests',
    '/testimonials',
    '/media/admin',
    '/gallery/admin/123',
    '/media/upload-policy',
    '/site-settings',
    '/integrations',
    '/integrations?_fresh=123',
    '/notifications/automation',
    '/unknown',
  ]) {
    assert.equal(isCacheableGet({ method: 'get', url }), false, url)
  }
  for (const url of [
    '/products/abc',
    '/products/categories/all',
    '/brands',
    '/media',
    '/faqs',
    '/testimonials/approved',
  ]) {
    assert.equal(isCacheableGet({ method: 'get', url }), true, url)
    assert.equal(
      isCacheableGet({ method: 'get', url, headers: { Authorization: 'Bearer token' } }),
      false,
      url,
    )
  }
})

test('authorization headers always exclude a request from caching', () => {
  assert.equal(isCacheableGet({ method: 'get', headers: { Authorization: 'Bearer token' } }), false)
  assert.equal(isCacheableGet({ method: 'get', headers: { authorization: 'Bearer token' } }), false)
  assert.equal(hasAuthorizationHeader({ headers: { get: () => 'Bearer token' } }), true)
})
