import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/sim.mjs'
import { persist, restore } from '../src/save.mjs'
test('Teluk Bara restores different modes, mission, loot, pursuit, vehicle and camera', () => {
  const m = new Map(),
    store = { setItem: (k, v) => m.set(k, v), getItem: (k) => m.get(k) }
  const g = new Game('story')
  g.advance()
  g.advance()
  g.loot[2].taken = true
  g.ride = g.cars[3]
  g.ride.speed = 4
  g.tick(0.02)
  assert.ok(persist(store, g, 1.3, 0.12))
  assert.ok(persist(store, new Game('free')))
  const { game: r, yaw, pitch } = restore(store, 'story')
  assert.equal(r.level, 2)
  assert.equal(r.cash, g.cash)
  assert.equal(r.ride, r.cars[3])
  assert.equal(r.p.x, g.p.x)
  assert.equal(r.traffic[1].z, g.traffic[1].z)
  assert.equal(r.collected, 1)
  assert.equal(r.cops.length, 2)
  assert.equal(yaw, 1.3)
  assert.equal(pitch, 0.12)
  assert.equal(restore(store, 'free').game.level, 0)
  r.tick(1 / 60)
  r.ride = null
  assert.ok(persist(store, r))
  assert.equal(restore(store, 'story').game.ride, null)
  const raw = JSON.parse(m.get('teluk-bara/v1/story'))
  raw.ride = 100
  assert.equal(restore({ getItem: () => JSON.stringify(raw) }, 'story'), null)
  assert.equal(restore({}, 'story'), null)
})
