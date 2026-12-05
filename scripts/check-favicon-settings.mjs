import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { build } from 'esbuild'
const bundle = await build({
  entryPoints: ['src/data/defaultSiteSettings.js'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
  define: { 'import.meta.env': '{}' },
})
const fixture = { exports: {} }
new Function('module', 'exports', bundle.outputFiles[0].text)(fixture, fixture.exports)
let settings = {
  ...fixture.exports.DEFAULT_SITE_SETTINGS,
  siteLogo: 'https://example.com/logo.png',
  _revision: 1,
}
const saved = []
const dir = await mkdtemp(path.join(os.tmpdir(), 'bsc-favicon-check-'))
const browser = spawn(
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${dir}`,
    '--no-first-run',
    'about:blank',
  ],
  { windowsHide: true, stdio: 'ignore' },
)
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const wait = async (f) => {
  for (let i = 0; i < 150; i++) {
    const v = await f().catch(() => false)
    if (v) return v
    await pause(100)
  }
  throw Error('Favicon check timed out')
}
let ws
try {
  const port = await wait(
    async () => (await readFile(path.join(dir, 'DevToolsActivePort'), 'utf8')).split('\n')[0],
  )
  const tab = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  ).json()
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r, { once: true }))
  let seq = 0
  const pending = new Map()
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })
  ws.addEventListener('message', async (e) => {
    const m = JSON.parse(e.data)
    if (m.id) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) p.reject(Error(m.error.message))
      else p.resolve(m.result)
    } else if (m.method === 'Fetch.requestPaused') {
      const { requestId, request } = m.params
      const url = new URL(request.url)
      if (url.pathname.includes('site-settings')) console.log(request.method, url.pathname)
      let data = []
      if (url.pathname === '/api/site-settings') {
        if (request.method === 'PUT') {
          const body = JSON.parse(request.postData)
          assert.equal(body._revision, settings._revision)
          settings = { ...body, _revision: settings._revision + 1 }
          saved.push(settings)
        }
        data = settings
      } else if (url.pathname === '/api/site-settings/images')
        data = { src: 'https://example.com/new-tab.png' }
      else if (url.pathname === '/api/auth/me')
        data = { _id: 'admin', fullName: 'Test Admin', role: 'superadmin' }
      else if (url.pathname.endsWith('/upload-policy')) data = { serverMaxVideoSizeMB: 100 }
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Access-Control-Allow-Headers', value: 'authorization,content-type,if-match' },
          { name: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,OPTIONS' },
        ],
        body: Buffer.from(JSON.stringify({ success: true, data })).toString('base64'),
      })
    }
  })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (r.exceptionDetails) throw Error(r.exceptionDetails.text)
    return r.result.value
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString('base64url')
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `localStorage.setItem('adminToken','header.${payload}.signature');localStorage.setItem('adminUser','{}')`,
  })
  await send('Page.navigate', {
    url: (process.env.TEST_SITE_URL || 'http://127.0.0.1:4174') + '/admin/settings?tab=branding',
  })
  await wait(() => evaluate(`Boolean(document.querySelector('input[name=favicon]'))`))
  const initial = await evaluate(`document.querySelector('link[rel=icon]').href`)
  await evaluate(
    `(()=>{const input=document.querySelector('input[name=favicon]');const transfer=new DataTransfer();transfer.items.add(new File([new Uint8Array([137,80,78,71])],'tab.png',{type:'image/png'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))})()`,
  )
  await wait(() =>
    evaluate(
      `Boolean(document.querySelector('img[alt="Favicon preview"]')?.src.includes('new-tab.png'))`,
    ),
  ).catch(async (e) => {
    console.log(await evaluate('document.body.innerText'))
    throw e
  })
  assert.equal(
    await evaluate(`document.querySelector('link[rel=icon]').href`),
    initial,
    'Draft should not publish before saving',
  )
  await evaluate(
    `[...document.querySelectorAll('button')].find(b=>b.textContent==='Save all changes').click()`,
  )
  await wait(() =>
    evaluate(`document.querySelector('link[rel=icon]').href==='https://example.com/new-tab.png'`),
  )
  assert.equal(saved[0].siteLogo, 'https://example.com/logo.png')
  await send('Page.reload')
  await wait(() =>
    evaluate(
      `document.querySelector('link[rel=icon]')?.href==='https://example.com/new-tab.png' && Boolean(document.querySelector('input[name=favicon]'))`,
    ),
  )
  await evaluate(
    `[...document.querySelectorAll('button')].find(b=>b.textContent==='Remove favicon').click()`,
  )
  await evaluate(
    `[...document.querySelectorAll('button')].find(b=>b.textContent==='Save all changes').click()`,
  )
  await wait(() =>
    evaluate(`document.querySelector('link[rel=icon]').href.endsWith('/favicon.svg')`),
  )
  assert.equal(saved.at(-1).siteFavicon, '')
  assert.equal(saved.at(-1).siteLogo, 'https://example.com/logo.png')
  console.log(
    'Favicon upload preview, save, reload, removal, default restoration and logo independence passed.',
  )
} finally {
  ws?.close()
  browser.kill()
}
