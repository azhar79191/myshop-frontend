import { spawn } from 'node:child_process'
import { mkdtemp, readFile, writeFile, mkdir } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
const base = process.env.AUDIT_URL || 'https://bismillahspraycenter.vercel.app'
const dir = await mkdtemp(path.join(os.tmpdir(), 'bsc-page-audit-'))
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
let ws
try {
  let port
  for (let i = 0; i < 100; i++) {
    try {
      port = (await readFile(path.join(dir, 'DevToolsActivePort'), 'utf8')).split('\n')[0]
      break
    } catch {
      /* Chrome may still be starting. */
    }
    await pause(100)
  }
  if (!port) throw new Error('Chrome did not expose a debugging port')
  const tab = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  ).json()
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r, { once: true }))
  let id = 0
  const pending = new Map()
  const intercepted = new Set()
  let issues = [],
    errors = []
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const seq = ++id
      pending.set(seq, { resolve, reject })
      ws.send(JSON.stringify({ id: seq, method, params }))
    })
  ws.addEventListener('message', async (e) => {
    const m = JSON.parse(e.data)
    if (m.id) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      if (m.error) p.reject(Error(m.error.message))
      else p.resolve(m.result)
    } else if (m.method === 'Fetch.requestPaused') {
      // Read-only bridge for local previews. Never forward a mutation, cookie,
      // or admin token to the production API.
      const { requestId, request } = m.params
      intercepted.add(requestId)
      const url = new URL(request.url)
      const headers = [
        { name: 'Content-Type', value: 'application/json' },
        { name: 'Access-Control-Allow-Origin', value: '*' },
        { name: 'Access-Control-Allow-Headers', value: 'authorization,content-type,if-match' },
        { name: 'Access-Control-Allow-Methods', value: 'GET,HEAD,OPTIONS' },
      ]
      let status = 405
      let body = JSON.stringify({ success: false, message: 'Audit only permits public reads' })
      try {
        if (request.method === 'OPTIONS') status = 204
        else if (request.method === 'GET' && !/\/admin(?:\/|$)|\/auth(?:\/|$)/.test(url.pathname)) {
          const response = await fetch(
            process.env.AUDIT_PROXY_API.replace(/\/$/, '') +
              url.pathname.replace(/^\/api/, '') +
              url.search,
            { signal: AbortSignal.timeout(15000) },
          )
          status = response.status
          body = await response.text()
        }
      } catch (error) {
        status = 502
        body = JSON.stringify({ success: false, message: error.message })
      }
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: status,
        responseHeaders: headers,
        body: status === 204 ? undefined : Buffer.from(body).toString('base64'),
      })
        .catch((error) => {
          // Navigating away can cancel an in-flight intercepted request.
          if (!error.message.includes('Invalid InterceptionId')) errors.push(error.message)
        })
        .finally(() => intercepted.delete(requestId))
    } else if (m.method === 'Audits.issueAdded') issues.push(m.params.issue)
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text)
  })
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result
      .value
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Audits.enable')
  await send('Accessibility.enable')
  if (process.env.AUDIT_PROXY_API)
    await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] })
  const width = Number(process.env.AUDIT_WIDTH || 390)
  const height = Number(process.env.AUDIT_HEIGHT || 844)
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: Number(process.env.AUDIT_DPR || 2),
    mobile: width < 768,
  })
  if (process.env.AUDIT_SCREENSHOTS) await mkdir(process.env.AUDIT_SCREENSHOTS, { recursive: true })
  const routes = [
    '',
    '/about',
    '/products',
    '/services',
    '/brands',
    '/media',
    '/contact',
    '/quote',
    '/privacy-policy',
    '/terms-and-conditions',
  ]
  const results = []
  const targets =
    process.argv.length > 2
      ? process.argv.slice(2)
      : [
          ...['en', 'ur'].flatMap((lang) => routes.map((r) => `/${lang}${r}`)),
          '/admin/login',
          '/admin/forgot-password',
          '/admin/reset-password',
        ]
  for (const route of targets) {
    issues = []
    errors = []
    await send('Page.navigate', { url: base + route })
    for (let i = 0; i < 100; i++) {
      await pause(100)
      if (
        await evaluate(`document.readyState==='complete' && Boolean(document.querySelector('h1'))`)
      )
        break
    }
    await pause(1000)
    if (process.env.AUDIT_PROXY_API) {
      for (let attempt = 0; attempt < 150 && intercepted.size; attempt++) await pause(100)
    }
    await evaluate(
      `(async()=>{for(let y=0;y<Math.min(document.body.scrollHeight,30000);y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0)})()`,
    )
    await pause(300)
    if (process.env.AUDIT_SCREENSHOTS) {
      const shot = await send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      })
      await writeFile(
        path.join(
          process.env.AUDIT_SCREENSHOTS,
          `${route.replaceAll('/', '_') || 'home'}-${width}.png`,
        ),
        Buffer.from(shot.data, 'base64'),
      )
    }
    const ax = await send('Accessibility.getFullAXTree')
    const data = await evaluate(
      `({viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},headings:[...document.querySelectorAll('h1,h2,h3')].slice(0,24).map(h=>({text:h.textContent.trim(),fontSize:getComputedStyle(h).fontSize,lineHeight:getComputedStyle(h).lineHeight})),title:document.title,h1:document.querySelector('h1')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,resources:performance.getEntriesByType('resource').filter(r=>/\\.(js|css)(\\?|$)/.test(r.name)).map(r=>({url:r.name,bytes:r.transferSize})),images:[...document.images].filter(i=>i.currentSrc).map(i=>({url:i.currentSrc,source:i.getAttribute('src'),width:i.width,height:i.height,natural:i.naturalWidth,fit:getComputedStyle(i).objectFit,loaded:i.complete&&i.naturalWidth>0,sizes:i.sizes,srcset:i.srcset})),product:[...document.querySelectorAll('a')].map(a=>a.pathname).find(p=>/\\/products\\/[^/]+$/.test(p))})`,
    )
    const row = {
      route,
      ...data,
      issueDetails: issues,
      unnamedButtons: ax.nodes.filter(
        (n) => !n.ignored && n.role?.value === 'button' && !n.name?.value,
      ).length,
      issues: [...new Set(issues.map((i) => i.code))],
      errors,
    }
    results.push(row)
    if (route.endsWith('/products') && row.product && !targets.includes(row.product))
      targets.push(row.product)
    console.log(
      JSON.stringify({
        route,
        h1: row.h1,
        unnamedButtons: row.unnamedButtons,
        issues: row.issues,
        errors,
        overflow: row.overflow,
      }),
    )
  }
  await writeFile(
    process.env.AUDIT_OUTPUT || 'test-artifacts/live-page-audit.json',
    JSON.stringify(results, null, 2),
  )
} finally {
  ws?.close()
  browser.kill()
}
