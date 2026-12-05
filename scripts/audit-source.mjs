import { build } from 'esbuild'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
const root = process.cwd()
const files = []
async function walk(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name)
    if (entry.isDirectory()) await walk(file)
    else if (/\.(jsx?|css)$/.test(file)) files.push(file)
  }
}
await walk(path.join(root, 'src'))
const result = await build({
  entryPoints: ['src/main.jsx'],
  format: 'esm',
  bundle: true,
  write: false,
  metafile: true,
  packages: 'external',
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  define: { 'import.meta.env': '{}' },
})
const used = new Set(Object.keys(result.metafile.inputs).map((file) => path.resolve(file)))
const apiEntries = (await readdir('api'))
  .filter((file) => file.endsWith('.js'))
  .map((file) => 'api/' + file)
const server = await build({
  entryPoints: apiEntries,
  bundle: true,
  write: false,
  metafile: true,
  packages: 'external',
  platform: 'node',
  format: 'esm',
  outdir: 'audit-output',
  define: { 'import.meta.env': '{}' },
})
const serverUsed = new Set(Object.keys(server.metafile.inputs).map((file) => path.resolve(file)))
const sizes = await Promise.all(
  files.map(async (file) => ({
    path: path.relative(root, file).replaceAll('\\', '/'),
    lines: (await readFile(file, 'utf8')).split('\n').length,
  })),
)
const report = {
  sourceFiles: files.length,
  runtimeInputFiles: used.size,
  notInClientOrServerGraph: files
    .filter((file) => /\.jsx?$/.test(file) && !used.has(file) && !serverUsed.has(file))
    .map((file) => path.relative(root, file).replaceAll('\\', '/')),
  largestFiles: sizes.sort((a, b) => b.lines - a.lines).slice(0, 20),
}
await writeFile('test-artifacts/source-inventory.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
