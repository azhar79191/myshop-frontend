import test from 'node:test'
import assert from 'node:assert/strict'
import { whatsappMessage } from '../src/utils/whatsappMessage.js'
test('WhatsApp templates follow page and language while leaving arbitrary placeholders literal', () => {
  const settings = {
    siteName: 'Test Farm',
    contact: { whatsappMessage: '{business}: {page} {unknown}' },
  }
  assert.equal(
    whatsappMessage({ settings, pathname: '/services' }),
    'Test Farm: agricultural services {unknown}',
  )
  assert.match(whatsappMessage({ settings, pathname: '/products', locale: 'ur' }), /مصنوعات/)
  assert.equal(
    whatsappMessage({ settings, pathname: '/products', origin: 'https://example.com' }).split(
      '\n',
    )[1],
    'https://example.com/products',
  )
})
