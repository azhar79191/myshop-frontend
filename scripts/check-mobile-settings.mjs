import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'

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
const { DEFAULT_SITE_SETTINGS } = fixture.exports

const baseUrl = process.env.TEST_SITE_URL || 'http://127.0.0.1:5173'
const directory = await mkdtemp(path.join(os.tmpdir(), 'shop-browser-test-'))
const browser = spawn(
  process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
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
  for (let attempt = 0; attempt < 150; attempt += 1) {
    const value = await callback().catch(() => false)
    if (value) return value
    await pause(100)
  }
  throw new Error('Browser check timed out')
}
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
  const settings = { ...DEFAULT_SITE_SETTINGS, theme: { primary: '#49316b', accent: '#e39a26' } }
  let settingsDelay = 1500
  connection.addEventListener('message', async (event) => {
    const message = JSON.parse(event.data)
    if (message.method === 'Runtime.exceptionThrown')
      console.error(
        message.params.exceptionDetails.exception?.description ||
          message.params.exceptionDetails.text,
      )
    if (message.id) {
      const request = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) request.reject(new Error(message.error.message))
      else request.resolve(message.result)
    } else if (message.method === 'Fetch.requestPaused') {
      const { requestId, request } = message.params
      const pathname = new URL(request.url).pathname
      if (!pathname.startsWith('/api/')) {
        await send('Fetch.continueRequest', { requestId })
        return
      }
      let data = []
      if (pathname === '/api/site-settings') {
        await pause(settingsDelay)
        data = settings
      } else if (pathname === '/api/auth/me')
        data = { _id: 'admin', fullName: 'Test Admin', role: 'superadmin' }
      else if (pathname.endsWith('/upload-policy')) data = { serverMaxVideoSizeMB: 100 }
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body: Buffer.from(JSON.stringify({ success: true, data })).toString('base64'),
      })
    }
  })
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 393,
    height: 851,
    deviceScaleFactor: 2.75,
    mobile: true,
  })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true })
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString('base64url')
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `localStorage.setItem('adminToken', 'header.${payload}.signature'); localStorage.setItem('adminUser', JSON.stringify({fullName:'Test Admin'}));`,
  })
  await send('Page.navigate', { url: `${baseUrl}/admin/settings` })
  await waitFor(() =>
    evaluate(`Boolean(document.querySelector('[aria-label="Loading website settings"]'))`),
  )
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('[aria-label="Loading website settings"]')).backgroundColor`,
    ),
    'rgb(255, 255, 255)',
  )
  try {
    await waitFor(() =>
      evaluate(`Boolean(document.querySelector('#settings-panel-business input'))`),
    )
  } catch (error) {
    console.error(await evaluate('document.body.innerText.slice(0, 1000)'))
    throw error
  }
  assert.equal(
    await evaluate(
      `getComputedStyle(document.documentElement).getPropertyValue('--theme-primary-rgb').trim()`,
    ),
    '73 49 107',
  )
  await evaluate(
    `window.typingField = document.querySelector('#settings-panel-business input'); typingField.focus();`,
  )
  for (const character of 'Hello farmer') {
    await send('Input.insertText', { text: character })
    await pause(50)
    assert.equal(
      await evaluate('document.activeElement === typingField && typingField.isConnected'),
      true,
      `Input lost focus after ${character}`,
    )
  }
  console.log('Mobile settings input keeps focus while typing.')
  await evaluate(`document.getElementById('settings-tab-homepage').click()`)
  await waitFor(() => evaluate(`!document.getElementById('settings-panel-homepage').hidden`))
  await evaluate(
    `window.typingField = document.querySelector('#settings-panel-homepage input'); typingField.focus();`,
  )
  for (const character of 'New headline') {
    await send('Input.insertText', { text: character })
    await pause(50)
    assert.equal(
      await evaluate('document.activeElement === typingField && typingField.isConnected'),
      true,
    )
  }
  console.log('Homepage draft input keeps focus while typing.')
  for (const tab of ['business', 'homepage', 'about', 'catalog']) {
    await evaluate(`document.getElementById('settings-tab-${tab}').click()`)
    await waitFor(() => evaluate(`!document.getElementById('settings-panel-${tab}').hidden`))
    const count = await evaluate(
      `document.querySelectorAll('#settings-panel-${tab} input:not([type]), #settings-panel-${tab} input[type="text"], #settings-panel-${tab} textarea').length`,
    )
    for (let index = 0; index < count; index += 1) {
      await evaluate(
        `window.typingField = document.querySelectorAll('#settings-panel-${tab} input:not([type]), #settings-panel-${tab} input[type="text"], #settings-panel-${tab} textarea')[${index}]; typingField.focus();`,
      )
      for (const character of 'abc') {
        await send('Input.insertText', { text: character })
        await pause(20)
        assert.equal(
          await evaluate('document.activeElement === typingField && typingField.isConnected'),
          true,
          `${tab} field ${index} lost focus`,
        )
      }
    }
  }
  console.log('All settings text fields retain the same focused DOM node.')
  await evaluate(
    `window.typingField = document.querySelector('#settings-panel-catalog textarea'); typingField.focus(); typingField.setSelectionRange(typingField.value.length, typingField.value.length);`,
  )
  await send('Input.insertText', { text: '\n' })
  await pause(100)
  assert.equal(
    await evaluate(
      `typingField.value.endsWith(String.fromCharCode(10)) && document.activeElement === typingField`,
    ),
    true,
    'Category editor removed the typed newline',
  )
  console.log('Category editor preserves typed newlines and focus.')
  await evaluate(`document.activeElement.blur()`)
  await evaluate(
    `window.confirm = () => true; [...document.querySelectorAll('button')].find(button => button.textContent === 'Discard changes').click()`,
  )
  await pause(100)
  settingsDelay = 1500
  await send('Page.reload')
  await waitFor(() => evaluate(`Boolean(document.querySelector('[role="status"]'))`))
  assert.equal(
    await evaluate(
      `getComputedStyle(document.documentElement).getPropertyValue('--theme-primary-rgb').trim()`,
    ),
    '73 49 107',
  )
  console.log('Returning visit uses the saved theme while the settings request is pending.')
  await waitFor(() => evaluate(`Boolean(document.querySelector('#settings-panel-business input'))`))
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
