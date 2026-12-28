import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = pathToFileURL(process.argv[2] + '/')
const { game } = await import(new URL('src/gameplay.mjs', dir))
const { config } = await import(new URL('data/config.mjs', dir))
const m = new Map(),
  g = game(config, { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) })
const dash = () => g.step(1 / 60, { use: true })
dash()
assert.equal(g.state.player.z, 3)
assert.ok(g.save())
assert.ok(g.load())
dash()
assert.equal(g.state.player.z, 3)
for (let i = 0; i < 120; i++) g.step(1 / 60)
dash()
assert.equal(g.state.result, 'win')
