import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, mkdir, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'

// Deterministic browser checks: all API calls are intercepted; no customer data is submitted.
const bundled = await build({
  entryPoints: ['src/data/defaultSiteSettings.js'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
  define: { 'import.meta.env': '{}' },
})
const fixture = { exports: {} }
new Function('module', 'exports', bundled.outputFiles[0].text)(fixture, fixture.exports)
const settings = fixture.exports.DEFAULT_SITE_SETTINGS
const integrationFixture = {
  revision: 0,
  encryptionReady: true,
  history: [],
  fields: [
    {
      key: 'WHATSAPP_ACCESS_TOKEN',
      group: 'whatsapp',
      label: 'WhatsApp access token',
      secret: true,
      max: 4000,
      configured: true,
      source: 'hosting',
    },
    {
      key: 'LEAD_NOTIFICATION_WEBHOOK',
      group: 'notifications',
      label: 'Notification webhook URL',
      secret: true,
      max: 2000,
      configured: false,
      source: 'unset',
    },
    {
      key: 'CLOUDINARY_CLOUD_NAME',
      group: 'uploads',
      label: 'Cloudinary cloud name',
      secret: false,
      max: 100,
      configured: true,
      source: 'hosting',
      value: 'test-cloud',
    },
    {
      key: 'RESEND_API_KEY',
      group: 'recovery',
      label: 'Recovery email API key',
      secret: true,
      max: 500,
      configured: false,
      source: 'unset',
    },
  ],
}
const baseUrl = process.env.TEST_SITE_URL || 'http://127.0.0.1:5173'
const screenshotDirectory = path.resolve(process.env.SCREENSHOT_DIR || 'test-artifacts')
await mkdir(screenshotDirectory, { recursive: true })
const directory = await mkdtemp(path.join(os.tmpdir(), 'shop-workflow-test-'))
const browser = spawn(
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${directory}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ],
  { windowsHide: true, stdio: 'ignore' },
)
const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const waitFor = async (callback) => {
  for (let i = 0; i < 250; i++) {
    const value = await callback().catch(() => false)
    if (value) return value
    await pause(100)
  }
  throw new Error('Browser check timed out')
}
const product = {
  _id: '507f1f77bcf86cd799439011',
  slug: 'seed-test',
  name: 'Certified wheat seed',
  description: 'Carefully selected seed for your farm.',
  category: 'Seeds',
  brand: 'Field Brand',
  crops: ['Wheat', 'Cotton'],
  activeIngredient: 'Manufacturer supplied details',
  formulation: 'Seed',
  stockStatus: 'In Stock',
  sizes: [
    { size: '1kg', price: 1000, stockStatus: 'In Stock' },
    { size: '5kg', price: 4000, stockStatus: 'Out of Stock' },
  ],
  usage: 'Follow the manufacturer label.',
  image: `${baseUrl}/logo.svg`,
  ratings: { average: 4, count: 1 },
  translations: {
    ur: { name: 'گندم کا تصدیق شدہ بیج', description: 'آپ کے کھیت کے لیے منتخب بیج۔' },
  },
}
const admin = {
  _id: '507f1f77bcf86cd799439022',
  fullName: 'Test Admin',
  username: 'test-admin',
  email: 'test@example.com',
  role: 'superadmin',
  isActive: true,
}
const lead = {
  _id: '507f1f77bcf86cd799439033',
  name: 'Test Farmer',
  phone: '03001234567',
  message: 'Please arrange a field visit.',
  status: 'New',
  serviceType: 'Soil Testing',
  crop: 'Wheat',
  village: 'Test village',
  acreage: 2,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  followUpAt: '2020-01-01',
}
const summary = {
  products: 75,
  contacts: 90,
  services: 25,
  pendingReviews: 3,
  lowStock: 4,
  overdue: 2,
  newContacts: 5,
  newServices: 6,
  categories: [{ _id: 'Seeds', count: 75 }],
  contactMonths: [],
  productMonths: [],
  gallery: 4,
  faqs: 5,
  brands: 3,
  testimonials: 6,
}
const requests = []
const runtimeErrors = []
let connection
try {
  const port = await waitFor(
    async () => (await readFile(path.join(directory, 'DevToolsActivePort'), 'utf8')).split('\n')[0],
  )
  const target = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  ).json()
  connection = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve) => connection.addEventListener('open', resolve, { once: true }))
  let sequence = 0
  const pending = new Map()
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++sequence
      pending.set(id, { resolve, reject })
      connection.send(JSON.stringify({ id, method, params }))
    })
  connection.addEventListener('message', async (event) => {
    const message = JSON.parse(event.data)
    if (message.method === 'Runtime.exceptionThrown')
      runtimeErrors.push(
        message.params.exceptionDetails.exception?.description ||
          message.params.exceptionDetails.text,
      )
    if (message.id) {
      const request = pending.get(message.id)
      pending.delete(message.id)
      // Navigation can cancel an intercepted API request before its fixture resolves.
      if (message.error?.message === 'Invalid InterceptionId.') request.resolve({})
      else if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    } else if (message.method === 'Fetch.requestPaused') {
      const { requestId, request } = message.params
      const url = new URL(request.url)
      if (!url.pathname.startsWith('/api/')) {
        await send('Fetch.continueRequest', { requestId })
        return
      }
      requests.push({
        pathname: url.pathname,
        search: url.search,
        method: request.method,
        body: request.postData ? JSON.parse(request.postData) : null,
      })
      let data = [],
        pagination
      if (url.pathname === '/api/site-settings') data = settings
      else if (url.pathname === '/api/integrations') {
        if (request.method === 'PUT') {
          integrationFixture.revision++
          const changes = JSON.parse(request.postData).changes
          integrationFixture.fields = integrationFixture.fields.map((field) =>
            Object.hasOwn(changes, field.key)
              ? {
                  ...field,
                  configured: Boolean(changes[field.key]),
                  source:
                    changes[field.key] === null
                      ? 'hosting'
                      : changes[field.key]
                        ? 'saved'
                        : 'disabled',
                }
              : field,
          )
        }
        data = integrationFixture
      } else if (url.pathname === '/api/notifications/automation')
        data = { alertsConfigured: false, whatsappConfigured: false, alerts: {}, whatsapp: {} }
      else if (url.pathname === '/api/quotes' && request.method === 'POST')
        data = { reference: 'REFERENCE-123' }
      else if (url.pathname === '/api/auth/me') data = admin
      else if (['/api/auth/staff', '/api/auth/admins'].includes(url.pathname)) data = [admin]
      else if (url.pathname === '/api/dashboard') data = summary
      else if (url.pathname.endsWith('/upload-policy')) data = { serverMaxVideoSizeMB: 100 }
      else if (url.pathname === '/api/products/admin/list') {
        data = [product]
        pagination = { currentPage: 1, totalPages: 1, totalItems: 1, itemsPerPage: 20 }
      } else if (url.pathname === '/api/site-settings/configuration') data = { cloudUploads: true }
      else if (url.pathname.includes('/products/categories')) data = ['Seeds']
      else if (url.pathname.includes('/products/brands')) data = ['Field Brand']
      else if (
        url.pathname.includes('/products/') &&
        !url.pathname.includes('/featured/') &&
        !url.pathname.endsWith('/related')
      )
        data = product
      else if (url.pathname === '/api/products' || url.pathname.includes('/featured/')) {
        data = [product]
        pagination = { currentPage: 1, totalPages: 1, totalItems: 1, itemsPerPage: 12 }
      } else if (url.pathname === '/api/testimonials/approved')
        data = [{ _id: 'review', name: 'Test Farmer', rating: 4, message: 'A useful product.' }]
      else if (['/api/contact', '/api/service-requests'].includes(url.pathname)) {
        if (request.method === 'POST') data = { reference: 'REFERENCE-123' }
        else {
          data = [lead]
          pagination = {
            currentPage: 1,
            totalPages: 2,
            totalItems: 25,
            itemsPerPage: 20,
            hasNextPage: true,
          }
        }
      } else if (url.pathname.startsWith('/api/service-requests/') && request.method === 'PUT')
        data = { ...lead, ...JSON.parse(request.postData) }
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body: Buffer.from(
          JSON.stringify({ success: true, message: 'Saved', data, pagination }),
        ).toString('base64'),
      })
    }
  })
  const evaluate = async (expression) => {
    const value = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (value.exceptionDetails)
      throw new Error(value.exceptionDetails.exception?.description || value.exceptionDetails.text)
    return value.result.value
  }
  const screenshot = async (name) => {
    const result = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    })
    await writeFile(
      path.join(screenshotDirectory, `${name}.png`),
      Buffer.from(result.data, 'base64'),
    )
  }
  const navigate = async (route) => {
    await send('Page.navigate', { url: `${baseUrl}${route}` })
    try {
      const expectedPath = new URL(route, baseUrl).pathname.replace(/^\/(en|ur)(?=\/|$)/, '') || '/'
      await waitFor(() =>
        evaluate(
          `location.pathname === ${JSON.stringify(expectedPath)} && document.readyState !== 'loading' && Boolean(document.querySelector("main h1, .workflow-page h1"))`,
        ),
      )
    } catch (error) {
      console.error({
        route,
        text: await evaluate('document.body.innerText.slice(0,1500)'),
        runtimeErrors,
        requests,
      })
      await screenshot('failure')
      throw error
    }
  }
  const clickText = async (text) =>
    evaluate(
      `[...document.querySelectorAll('button,a')].find(element => element.textContent.trim() === ${JSON.stringify(text)}).click()`,
    )
  const fill = async (selector, text) => {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`)
    await send('Input.insertText', { text })
  }
  const overflow = async () => {
    const fits = await evaluate(
      'Boolean(document.documentElement) && document.documentElement.scrollWidth <= window.innerWidth + 1',
    )
    if (!fits)
      console.error(
        await evaluate(
          `({ width: innerWidth, scroll: document.documentElement.scrollWidth, elements: [...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,cls:el.className,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right})).filter(el=>el.left < -2 || el.right > innerWidth+2).slice(0,18) })`,
        ),
      )
    return fits
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
  for (const width of [320, 390, 768]) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    })
    for (const route of [
      '/',
      '/about',
      '/products',
      '/services',
      '/brands',
      '/media',
      '/contact',
      '/quote',
      '/privacy-policy',
      '/terms-and-conditions',
    ]) {
      await navigate(route)
      await pause(250)
      assert.equal(await overflow(), true, `${route} overflows at ${width}px`)
    }
    await waitFor(() => evaluate(`Boolean(document.querySelector('.site-bottom-nav button'))`))
    await evaluate(`document.querySelector('.site-bottom-nav button').click()`)
    await pause(350)
    assert.equal(
      await evaluate(`Boolean(document.querySelector('.site-mobile-menu:modal'))`),
      true,
      'More menu must stay open after rendering',
    )
    assert.equal(await evaluate(`document.querySelectorAll('.site-more-links a').length`), 3)
    await screenshot(`mobile-more-${width}`)
    await evaluate(`document.querySelector('.site-more-links a').click()`)
    await waitFor(() =>
      evaluate(
        `location.pathname.endsWith('/about') && !document.querySelector('.site-mobile-menu')`,
      ),
    )
  }
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await navigate('/products/seed-test')
  await waitFor(() =>
    evaluate(`document.querySelector('main h1')?.textContent === 'Certified wheat seed'`),
  )
  console.log('Product loaded')
  assert.equal(
    await evaluate(`document.querySelector('.site-whatsapp-float') === null`),
    true,
    'Product page must not have a duplicate floating WhatsApp action',
  )
  assert.equal(
    await evaluate(
      `(() => {const a=document.querySelector('.pd-quote-actions').getBoundingClientRect();const b=document.querySelector('.pd-actions').getBoundingClientRect();return b.top-a.bottom >= 12})()`,
    ),
    true,
    'Product action rows must have a visible gap',
  )
  assert.equal(await overflow(), true, 'Product page overflows mobile width')
  await evaluate(`document.querySelector('.pd-actions').scrollIntoView({block:'center'})`)
  await pause(300)
  await screenshot('mobile-product-actions')
  await evaluate('window.scrollTo(0,0)')
  await waitFor(() => evaluate(`document.querySelectorAll('input[name="pack-size"]').length === 2`))
  await evaluate(`document.querySelectorAll('input[name="pack-size"]')[1].click()`)
  assert.equal(await evaluate(`document.querySelector('.pd-quote-actions button').disabled`), true)
  await evaluate(
    `document.querySelectorAll('input[name="pack-size"]')[0].click(); document.querySelector('.pd-quote-actions button').click()`,
  )
  await screenshot('mobile-product')
  await evaluate(`document.querySelector('a[href$="/quote"]').click()`)
  await waitFor(() =>
    evaluate(`document.querySelector('main h1')?.textContent === 'Your quote basket'`),
  )
  assert.equal(await evaluate(`JSON.parse(localStorage.getItem('bsc_quote'))[0].quantity`), 1)
  await fill('.workflow-form input[autocomplete=name]', 'Test Farmer')
  await fill('.workflow-form input[type=tel]', '03001234567')
  await clickText('Save quote request')
  await waitFor(() => evaluate(`document.body.innerText.includes('REFERENCE-123')`))
  assert.ok(
    requests.some(
      (r) =>
        r.pathname === '/api/quotes' &&
        r.body?.items?.[0]?.size === '1kg' &&
        r.body.items[0].quantity === 1,
    ),
  )
  assert.equal(
    await evaluate(`document.querySelector('a[href*="wa.me"]').href.includes('REFERENCE-123')`),
    true,
  )
  await screenshot('mobile-quote')
  console.log('Quote flow passed')
  await evaluate(`document.querySelector('[aria-label="Switch to Urdu"]').click()`)
  await waitFor(() =>
    evaluate(
      `document.documentElement.dir === 'rtl' && document.querySelector('main h1').textContent.includes('قیمت')`,
    ),
  )
  await navigate('/ur/products?crop=Cotton')
  await waitFor(() =>
    evaluate(`document.querySelector('.catalog-crop select')?.value === 'Cotton'`),
  )
  assert.equal(
    await evaluate(
      `document.querySelector('.catalog-crop select option[value="Cotton"]').textContent`,
    ),
    'کپاس',
  )
  await waitFor(() =>
    Promise.resolve(
      requests.some((r) => r.pathname === '/api/products' && r.search.includes('crop=Cotton')),
    ),
  )
  await screenshot('mobile-catalog-urdu')
  assert.equal(await overflow(), true, 'Urdu catalog overflows mobile width')
  await navigate('/ur/products/seed-test')
  await waitFor(() =>
    evaluate(`document.querySelector('main h1')?.textContent === 'گندم کا تصدیق شدہ بیج'`),
  )
  assert.equal(await overflow(), true, 'Urdu product overflows mobile width')
  await screenshot('mobile-product-urdu')
  console.log('Urdu flow passed')
  await evaluate(`document.querySelector('button[lang="en"]').click()`)
  await navigate('/services')
  await waitFor(() => evaluate(`Boolean(document.querySelector('select[name=serviceType]'))`))
  await evaluate(
    `const select=document.querySelector('select[name=serviceType]'); select.value=select.options[1].value; select.dispatchEvent(new Event('change',{bubbles:true}))`,
  )
  for (const [name, value] of [
    ['name', 'Test Farmer'],
    ['phone', '03001234567'],
    ['village', 'Test village'],
    ['crop', 'Wheat'],
    ['acreage', '2'],
    ['message', 'Please arrange a field visit'],
  ])
    await fill(`[name=${name}]`, value)
  await clickText('Submit Request')
  await waitFor(() => evaluate(`document.body.innerText.includes('REFERENCE-123')`))
  assert.ok(
    requests.some(
      (r) =>
        r.pathname === '/api/service-requests' &&
        r.body?.village === 'Test village' &&
        r.body?.crop === 'Wheat',
    ),
  )
  await navigate('/contact')
  await waitFor(() => evaluate(`Boolean(document.querySelector('#contact-name'))`))
  for (const [selector, value] of [
    ['#contact-name', 'Test Farmer'],
    ['#contact-phone', '03001234567'],
    ['#contact-subject', 'Product question'],
    ['#contact-message', 'Please confirm stock availability'],
  ])
    await fill(selector, value)
  await clickText('Send Message')
  await waitFor(() => evaluate(`document.body.innerText.includes('REFERENCE-123')`))
  assert.ok(
    requests.some(
      (r) =>
        r.pathname === '/api/contact' && r.body?.preferredContact === 'phone' && !r.body?.email,
    ),
  )
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString('base64url')
  await evaluate(
    `localStorage.setItem('adminToken', 'header.${payload}.signature'); localStorage.setItem('adminUser', ${JSON.stringify(JSON.stringify(admin))})`,
  )
  await navigate('/admin/dashboard')
  await waitFor(() => evaluate(`document.body.innerText.includes('Today’s work')`))
  assert.equal(await overflow(), true, 'Admin dashboard overflows mobile width')
  await screenshot('mobile-admin-dashboard')
  await navigate('/admin/settings?tab=integrations')
  await waitFor(() =>
    evaluate(`Boolean(document.querySelector('#integration-mode-WHATSAPP_ACCESS_TOKEN'))`),
  )
  assert.equal(await overflow(), true, 'Integrations overflow mobile width')
  await evaluate(
    `document.querySelector('#integration-mode-WHATSAPP_ACCESS_TOKEN').value='replace';document.querySelector('#integration-mode-WHATSAPP_ACCESS_TOKEN').dispatchEvent(new Event('change',{bubbles:true}))`,
  )
  await waitFor(() =>
    evaluate(`Boolean(document.querySelector('[aria-label="WhatsApp access token"]'))`),
  )
  await fill('[aria-label="WhatsApp access token"]', 'fake-browser-token')
  await fill('input[autocomplete="current-password"]', 'fake-browser-password')
  await screenshot('mobile-integrations')
  await clickText('Save private integrations')
  await waitFor(() =>
    evaluate(
      `document.querySelector('input[autocomplete="current-password"]')?.value === '' && !document.querySelector('[aria-label="WhatsApp access token"]')`,
    ),
  )
  assert.ok(
    requests.some(
      (request) =>
        request.pathname === '/api/integrations' &&
        request.method === 'PUT' &&
        request.body.changes.WHATSAPP_ACCESS_TOKEN === 'fake-browser-token',
    ),
  )
  assert.equal(
    await evaluate(
      `Object.values(localStorage).some(value=>/fake-browser-(token|password)/.test(value))`,
    ),
    false,
    'Private drafts entered browser storage',
  )
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await screenshot('desktop-integrations')
  assert.equal(await overflow(), true, 'Integrations overflow desktop width')
  await evaluate('window.scrollTo(0,0)')
  await pause(250)
  await screenshot('desktop-integrations-overview')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  if (process.env.CHECK_INTEGRATIONS_ONLY === 'true') {
    assert.deepEqual(runtimeErrors, [], 'Unexpected browser runtime errors')
    console.log(
      'PASS: public mobile layouts, navigation, product and quote flows, integrations mobile/desktop layout, password-confirmed save, secret clearing and no credential localStorage.',
    )
  } else {
    await navigate('/admin/service-requests?overdue=true')
    await waitFor(() => evaluate(`Boolean(document.querySelector('.lead-overdue textarea'))`))
    await fill('.lead-overdue textarea', 'Call after harvest')
    await clickText('Save follow-up')
    await waitFor(() =>
      Promise.resolve(
        requests.some((r) => r.method === 'PUT' && r.body?.internalNotes === 'Call after harvest'),
      ),
    )
    await clickText('Next')
    await waitFor(() =>
      Promise.resolve(
        requests.some((r) => r.pathname === '/api/service-requests' && r.search.includes('page=2')),
      ),
    )
    await navigate('/admin/staff')
    await waitFor(() => evaluate(`Boolean(document.querySelector('form input[type=email]'))`))
    await fill('form input[type=email]', 'new-staff@example.com')
    await fill('form input[type=password]', 'test-long-password')
    await evaluate(`document.querySelectorAll('form input[type=text]')[0].focus()`)
    await send('Input.insertText', { text: 'new-staff' })
    await evaluate(`document.querySelectorAll('form input[type=text]')[1].focus()`)
    await send('Input.insertText', { text: 'New Staff' })
    await clickText('Create account')
    await waitFor(() =>
      Promise.resolve(
        requests.some((r) => r.pathname === '/api/auth/admin' && r.body?.username === 'new-staff'),
      ),
    )
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    })
    for (const route of [
      '/admin/dashboard',
      '/admin/products',
      '/admin/products/new',
      '/admin/media',
      '/admin/media/new',
      '/admin/brands',
      '/admin/brands/new',
      '/admin/testimonials',
      '/admin/faqs',
      '/admin/faqs/new',
      '/admin/contacts',
      '/admin/quotes',
      '/admin/profile',
      '/admin/settings?tab=branding',
    ]) {
      await navigate(route)
      await waitFor(() =>
        evaluate(
          `document.readyState === 'complete' && Boolean(document.querySelector('.admin-shell main h1')) && !document.querySelector('[aria-label="Loading page content..."]')`,
        ),
      )
      if (route.includes('/admin/settings'))
        await waitFor(() =>
          evaluate(
            `Boolean(document.querySelector('#settings-panel-branding input[name=favicon]'))`,
          ),
        )
      await pause(300)
      assert.equal(await overflow(), true, route + ' overflows desktop width')
      if (['/admin/dashboard', '/admin/products', '/admin/settings?tab=branding'].includes(route))
        await screenshot('desktop-' + route.replaceAll('/', '-').replaceAll('?', '-'))
      console.log('Admin screen passed: ' + route)
    }
    await navigate('/products/seed-test')
    await waitFor(() =>
      evaluate(`document.querySelector('main h1')?.textContent === 'Certified wheat seed'`),
    )
    assert.equal(await overflow(), true, 'Desktop product overflows')
    await screenshot('desktop-product')
    for (let visit = 0; visit < 2; visit++) {
      await navigate('/en/products')
      await waitFor(() =>
        evaluate(
          `Boolean(document.querySelector('.harvest-product-image img')?.complete && document.querySelector('.harvest-product-image img')?.naturalWidth > 0)`,
        ),
      )
      await waitFor(() =>
        evaluate(
          `Number(getComputedStyle(document.querySelector('.harvest-product-image img')).opacity) > .99`,
        ),
      )
      assert.equal(
        await evaluate(
          `getComputedStyle(document.querySelector('.harvest-product-image img')).objectFit`,
        ),
        'contain',
      )
    }
    console.log('Cached product images stay visible and preserve the whole product.')
    assert.deepEqual(runtimeErrors, [], 'Unexpected browser runtime errors')
    console.log(
      'PASS: pack availability, persisted basket, tracked quote, WhatsApp handoff, Urdu product and crop filters, booking details, phone-only contacts, dashboard, follow-up saves, server pagination, staff creation, mobile and desktop overflow.',
    )
  }
  await Promise.race([send('Browser.close'), pause(1000)])
} finally {
  connection?.close()
  browser.kill()
  await pause(500)
  const resolved = path.resolve(directory)
  if (!resolved.startsWith(`${path.resolve(os.tmpdir())}${path.sep}`))
    throw new Error('Unexpected browser profile path')
  await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
