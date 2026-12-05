import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const reports = process.argv.slice(2)
if (!reports.length) throw new Error('Provide one or more rendered-page audit JSON files.')
const sources = new Map()
for (const file of reports) {
  for (const page of JSON.parse(await readFile(file, 'utf8'))) {
    for (const image of page.images || []) {
      try {
        const url = new URL(image.source)
        if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') continue
        url.pathname = url.pathname.replace(/\/f_auto,q_auto,c_limit,w_\d+(?=\/)/g, '')
        const source = url.href
        const item = sources.get(source) || { source, pages: new Set(), largestDisplayWidth: 0 }
        item.pages.add(page.route)
        item.largestDisplayWidth = Math.max(item.largestDisplayWidth, image.width)
        sources.set(source, item)
      } catch {
        /* Relative and inline images do not need remote-source inspection. */
      }
    }
  }
}
const results = []
for (const item of sources.values()) {
  try {
    const response = await fetch(item.source, { signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer())
    const metadata = await sharp(bytes).metadata()
    const row = {
      ...item,
      pages: [...item.pages],
      width: metadata.width,
      height: metadata.height,
      bytes: bytes.length,
      needsLargerOriginal: metadata.width < item.largestDisplayWidth * 2,
    }
    results.push(row)
    console.log(`${metadata.width}x${metadata.height}: ${item.source}`)
  } catch (error) {
    results.push({ ...item, pages: [...item.pages], error: error.message })
  }
}
await writeFile('test-artifacts/image-source-audit.json', JSON.stringify(results, null, 2))
