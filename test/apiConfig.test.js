import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import axios from 'axios'

test('all endpoint helpers use the same API base in development and production', async () => {
  for (const [env, expected] of [
    [{ DEV: true }, '/api'],
    [{ DEV: false }, 'https://myshop-1sp3.onrender.com/api'],
    [{ DEV: true, VITE_API_BASE_URL: 'https://api.example/api' }, 'https://api.example/api'],
  ]) {
    const bundle = await build({
      stdin: {
        contents:
          "export { API_BASE_URL } from './src/api/config.js'; export { ENDPOINTS } from './src/api/endpoints.js'",
        resolveDir: fileURLToPath(new URL('../', import.meta.url)),
      },
      bundle: true,
      write: false,
      platform: 'node',
      format: 'cjs',
      define: { 'import.meta.env': JSON.stringify(env) },
    })
    const module = { exports: {} }
    new Function('module', 'exports', bundle.outputFiles[0].text)(module, module.exports)
    assert.equal(module.exports.API_BASE_URL, expected)
    const client = axios.create({ baseURL: module.exports.API_BASE_URL })
    assert.equal(
      client.getUri({ url: module.exports.ENDPOINTS.products.create }),
      expected + '/products',
    )
    assert.equal(
      client.getUri({ url: module.exports.ENDPOINTS.contact.submit }),
      expected + '/contact',
    )
    assert.equal(
      client.getUri({ url: module.exports.ENDPOINTS.faqs.update('123') }),
      expected + '/faqs/123',
    )
  }
})
