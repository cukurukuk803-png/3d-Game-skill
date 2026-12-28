import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const action = process.argv[2]
assert.ok(['--write', '--check'].includes(action), 'Specify --write or --check')
const pkg = JSON.parse(read('package.json', 'utf8'))
const lock = JSON.parse(read('package-lock.json', 'utf8')).packages
const catalog = JSON.parse(read('catalog/dependencies.json', 'utf8'))
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
for (const [name, version] of Object.entries({
  ...pkg.dependencies,
  ...pkg.devDependencies,
})) {
  const path = 'node_modules/' + name
  assert.equal(lock[path].version, version)
  assert.equal(JSON.parse(read(path + '/package.json', 'utf8')).version, version)
  assert.equal(lock[path].integrity, catalog[name + '@' + version][2])
}
function emit(dest, bytes) {
  if (action === '--write') write(dest, bytes)
  else assert.equal(hash(read(dest)), hash(bytes), 'Rebuild mismatch ' + dest)
  console.log(hash(bytes), dest)
}
const common = { bundle: true, format: 'esm', legalComments: 'inline', write: false }
// Cheerio 1.0/css-select 5 consume the former domutils re-exports.
// Re-expose the official predicates from domhandler without modifying node_modules.
const domAdapter = {
  name: 'domhandler-predicates',
  setup(builder) {
    builder.onLoad({ filter: /[\\/]domutils[\\/]dist[\\/]index\.js$/ }, ({ path }) => ({
      contents:
        read(path, 'utf8') +
        '\nexport {isTag,isCDATA,isText,isComment,isDocument,hasChildren} from "domhandler";\n',
      loader: 'js',
    }))
  },
}
const scout = await build({
  ...common,
  plugins: [domAdapter],
  platform: 'node',
  target: 'node20',
  stdin: {
    contents: read('scripts/scout-source/asset-scout.mjs', 'utf8'),
    sourcefile: 'scout.mjs',
    resolveDir: process.cwd(),
  },
  banner: {
    js: 'import {createRequire as sandboxRequire} from "node:module";const require=sandboxRequire(import.meta.url);',
  },
})
emit('scripts/asset-scout.mjs', scout.outputFiles[0].contents)

// Rapier 0.18.2 exposes init() but invokes its generated wasm-bindgen loader
// with raw bytes. Change only that call, preserving the inline WASM and all warnings.
const source = read('node_modules/@dimforge/rapier3d-compat/rapier.mjs', 'utf8')
const call = /yield xA\((lg\.toByteArray\("AGFzbQ[A-Za-z0-9+/=]+"\)\.buffer)\)/g
assert.equal(
  [...source.matchAll(call)].length,
  1,
  'Review the pinned Rapier loader before upgrading',
)
const updated = source.replace(call, 'yield xA({module_or_path:$1})')
const rapier = await build({
  ...common,
  platform: 'browser',
  target: 'es2020',
  minify: true,
  stdin: { contents: updated, sourcefile: 'rapier.mjs', resolveDir: process.cwd() },
})
emit(
  'vendor/rapier3d-compat.mjs',
  '// Modified for Arunika 3D: init supplies {module_or_path} to wasm-bindgen. Apache-2.0.\n' +
    rapier.outputFiles[0].text,
)
