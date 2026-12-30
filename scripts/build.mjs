import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { rolldown } from 'rolldown'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const inline = path => readFileSync(path).toString('base64')
const escapeScript = js => js.replace(/<\/script/gi, '<\\/script')

const build = await rolldown({ input: 'src/main.js' })
const { output } = await build.generate({ format: 'es' })
await build.close()

// Only the standalone file changes the runtime's source of WASM bytes.
const runtime = read('vendor/filament.js')
const marker = 'const moduleConfig = {};'
if (output.length !== 1 || !runtime.includes(marker)) throw Error('Unexpected Filament or bundle format')
const embedded = runtime.replace(marker, 'const moduleConfig = {wasmBinary: summerBytes(wasm)};')
const html = read('index.html')
  .replace('href="gallery/postbox.svg"', () => `href="data:image/svg+xml;base64,${inline('gallery/postbox.svg')}"`)
  .replace('<script src="vendor/filament.js"></script>', () => `<!--
Summerline · 夏野原
${read('LICENSE')}
Google Filament 1.82.0. WASM loading adapted for offline use.
${read('vendor/LICENSE')}
-->
<script>
const wasm = '${inline('vendor/filament.wasm')}'
function summerBytes(text) {
  return Uint8Array.fromBase64 ? Uint8Array.fromBase64(text) : Uint8Array.from(atob(text), c => c.charCodeAt(0))
}
${escapeScript(embedded)}
</script>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script type="module">
const fetch = async name => {
  if (name !== 'src/summer.filamat') throw Error('Missing embedded material ' + name)
  return new Response(summerBytes('${inline('src/summer.filamat')}'))
}
${escapeScript(output[0].code)}
</script>`)
if (!html.includes('function summerBytes(') || html.includes('src="src/main.js"')) {
  throw Error('Failed to embed the scene')
}
mkdirSync('dist', { recursive: true })
writeFileSync('dist/Summerline.html', html)
console.log('dist/Summerline.html', Buffer.byteLength(html), 'bytes')
