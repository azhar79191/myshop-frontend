import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, mkdir, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const base = process.env.TEST_SITE_URL || 'http://127.0.0.1:4180'
const origin = 'https://myshop-1sp3.onrender.com/api'
const [settingsResponse, mediaResponse] = await Promise.all([
  fetch(origin + '/site-settings', { signal: AbortSignal.timeout(15000) }),
  fetch(origin + '/media', { signal: AbortSignal.timeout(15000) }),
])
assert.ok(settingsResponse.ok && mediaResponse.ok, 'Public fixture data unavailable')
const settings = (await settingsResponse.json()).data
const photos = (await mediaResponse.json()).data
  .filter((item) => item.mediaType !== 'video' && item.image)
  .slice(0, 5)
assert.ok(photos.length >= 3, 'Three public photos are needed for navigation checks')
photos[0] = {
  ...photos[0],
  description: (photos[0].description || 'Our shop and field work. ').repeat(6),
}
const profile = await mkdtemp(path.join(os.tmpdir(), 'bsc-modal-check-'))
const browser = spawn(
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    'about:blank',
  ],
  { windowsHide: true, stdio: 'ignore' },
)
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const wait = async (callback) => {
  for (let i = 0; i < 150; i++) {
    if (await callback().catch(() => false)) return
    await pause(100)
  }
  throw new Error('Media viewer check timed out')
}
await mkdir('test-artifacts/media-viewer', { recursive: true })
let socket
try {
  let port
  await wait(async () => {
    port = (await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]
    return port
  })
  const tab = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  ).json()
  socket = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }))
  let sequence = 0
  const pending = new Map()
  const errors = []
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++sequence
      pending.set(id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
  socket.addEventListener('message', async (event) => {
    const message = JSON.parse(event.data)
    if (message.id) {
      const task = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) task.reject(new Error(message.error.message))
      else task.resolve(message.result)
    } else if (message.method === 'Runtime.exceptionThrown')
      errors.push(message.params.exceptionDetails.text)
    else if (message.method === 'Fetch.requestPaused') {
      const { requestId, request } = message.params
      const pathname = new URL(request.url).pathname
      let data = []
      if (pathname === '/api/site-settings') data = settings
      else if (pathname === '/api/media') data = photos
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Access-Control-Allow-Headers', value: 'authorization,content-type,if-match' },
          { name: 'Access-Control-Allow-Methods', value: 'GET,OPTIONS' },
        ],
        body: Buffer.from(JSON.stringify({ success: true, data })).toString('base64'),
      })
    }
  })
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
    return result.result.value
  }
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Accessibility.enable')
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await send('Page.navigate', { url: base + '/en/media' })
  await wait(() => evaluate(`document.querySelectorAll('.gallery-tile').length >= 3`))
  await evaluate(
    `document.querySelector('.gallery-tile').focus(); document.querySelector('.gallery-tile').click()`,
  )
  await wait(() =>
    evaluate(
      `document.querySelector('.media-viewer')?.open && document.querySelector('.media-viewer-stage > img')?.complete && document.querySelector('.media-viewer-stage > img')?.naturalWidth > 0`,
    ),
  )
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['mobile', 390, 844],
    ['small-mobile', 320, 568],
    ['landscape', 844, 390],
  ]) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 900,
    })
    await pause(350)
    const geometry = await evaluate(
      `(()=>{const d=document.querySelector('.media-viewer'),r=d.getBoundingClientRect(),f=document.querySelector('.media-viewer-footer').getBoundingClientRect(),c=document.querySelector('.media-viewer-close').getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,scroll:d.scrollHeight,client:d.clientHeight,footer:f.bottom,footerGap:r.bottom-f.bottom,close:c.top,fit:getComputedStyle(document.querySelector('.media-viewer-stage > img')).objectFit}})()`,
    )
    assert.ok(
      geometry.left >= -1 &&
        geometry.top >= -1 &&
        geometry.right <= width + 1 &&
        geometry.bottom <= height + 1,
      name + ': dialog outside viewport',
    )
    assert.ok(geometry.scroll <= geometry.client + 1, name + ': entire dialog scrolls')
    assert.ok(geometry.footer <= height && geometry.close >= 0, name + ': navigation is clipped')
    assert.equal(geometry.fit, 'contain')
    assert.ok(geometry.footerGap <= 2, name + ': unused space below modal controls')
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    })
    await writeFile(`test-artifacts/media-viewer/${name}.png`, Buffer.from(shot.data, 'base64'))
    console.log(name + ': image, close, thumbnails and navigation fit')
  }
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'ArrowRight',
    code: 'ArrowRight',
    windowsVirtualKeyCode: 39,
  })
  await wait(() =>
    evaluate(
      `document.querySelector('.media-viewer-thumbnail:nth-child(2)').getAttribute('aria-pressed') === 'true'`,
    ),
  )
  await evaluate(`document.querySelector('.media-viewer-thumbnail:nth-child(3)').click()`)
  await wait(() =>
    evaluate(
      `document.querySelector('.media-viewer-thumbnail:nth-child(3)').getAttribute('aria-pressed') === 'true'`,
    ),
  )
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await evaluate(
    `(()=>{const stage=document.querySelector('.media-viewer-stage');stage.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[new Touch({identifier:1,target:stage,clientX:70,clientY:200})],changedTouches:[new Touch({identifier:1,target:stage,clientX:70,clientY:200})]}));stage.dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[new Touch({identifier:1,target:stage,clientX:250,clientY:205})]}))})()`,
  )
  await wait(() =>
    evaluate(
      `document.querySelector('.media-viewer-thumbnail:nth-child(2)').getAttribute('aria-pressed') === 'true'`,
    ),
  )
  const ax = await send('Accessibility.getFullAXTree')
  assert.equal(
    ax.nodes.filter((node) => !node.ignored && node.role?.value === 'button' && !node.name?.value)
      .length,
    0,
  )
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  })
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  })
  await wait(() => evaluate(`!document.querySelector('.media-viewer').open`))
  assert.equal(await evaluate(`document.body.style.overflow`), '')
  assert.equal(await evaluate(`document.activeElement.classList.contains('gallery-tile')`), true)
  assert.deepEqual(errors, [])
  console.log(
    'PASS: keyboard navigation, thumbnails, mobile swipe, Escape, focus restoration, accessible controls and scroll restoration.',
  )
} finally {
  socket?.close()
  browser.kill()
}
