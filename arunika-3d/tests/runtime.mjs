import test from 'node:test'
import assert from 'node:assert/strict'
import { quest, complete, claim, ready } from '../systems/quests/index.mjs'
import { bag, equip, exchange, weight } from '../systems/inventory/index.mjs'
import { character } from '../systems/character/index.mjs'
import { strike, tickCombat, hurt } from '../systems/combat/index.mjs'
import { npc, think, perception } from '../systems/npc-ai/index.mjs'
import { slot, migrations } from '../systems/save/index.mjs'
import { controller, fixedStep } from '../engine/physics/index.mjs'
import { screen } from '../engine/ui/index.mjs'

test('quest accepts custom branches only after every goal, once', () => {
  const p = character(),
    q = quest('courier', ['dock']),
    rep = {},
    options = { pilot: { item: 'ward', xp: 70, rep: 4 } }
  assert.equal(claim(q, 'pilot', p, rep, options), false)
  assert.ok(complete(q, 'dock'))
  assert.ok(ready(q))
  assert.equal(complete(q, 'dock'), false)
  assert.ok(claim(q, 'pilot', p, rep, options))
  assert.equal(claim(q, 'pilot', p, rep, options), false)
  assert.equal(rep.pilot, 4)
  assert.equal(p.level, 2)
  assert.equal(p.bag.stock.ward, 1)
})
test('inventory rejects partial changes, overflow and removal of equipped item', () => {
  const b = bag(),
    before = structuredClone(b)
  assert.ok(!exchange(b, { tonic: -1, ward: 50 }))
  assert.deepEqual(b, before)
  assert.ok(!exchange(b, { blade: -1 }))
  assert.ok(equip(b, 'blade'))
  assert.ok(exchange(b, { blade: -1 }))
  assert.equal(weight(b), 2)
})
test('damage has a wind-up, direction, cooldown and invulnerability', () => {
  const p = { ...character(), x: 0, z: 0, y: 0, yaw: 0 }
  const a = npc(0, 0, 1.8),
    b = npc(1, 0, -2)
  assert.ok(strike(p))
  assert.ok(!strike(p))
  tickCombat(p, 0.15, [a, b])
  assert.equal(a.hp, 48)
  tickCombat(p, 0.05, [a, b])
  assert.ok(a.hp < 48)
  assert.equal(b.hp, 48)
  assert.ok(!hurt(a, 2))
})
test('NPC vision, hearing, chase, attack, flee and reputation', () => {
  const a = npc(0, 0, 0),
    p = { x: 0, z: -5 }
  assert.equal(perception(a, p).seen, false)
  think(a, p, 0.1, { noise: 6 })
  assert.equal(a.state, 'chase')
  p.z = -1
  think(a, p, 0.1)
  assert.equal(a.state, 'attack')
  a.hp = 2
  think(a, p, 0.1)
  assert.equal(a.state, 'flee')
  think(a, p, 0.1, { rep: { mist: 3 } })
  assert.equal(a.state, 'friendly')
})
test('migration, backup recovery, invalid payload and unavailable storage', () => {
  const m = new Map(),
    key = 'arunika/v2/t'
  const s = slot({ getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) }, 't', {
    migrations,
    check: (x) => Number.isInteger(x.score),
  })
  m.set(key, JSON.stringify({ version: 1, data: { score: 1, player: {} } }))
  assert.deepEqual(s.load().player.effects, [])
  assert.ok(s.write({ score: 2 }))
  assert.ok(s.write({ score: 3 }))
  assert.ok(!s.write({ score: -Infinity }))
  m.set(key, '{')
  assert.equal(s.load().score, 2)
  assert.ok(!slot({}, 'x', { check: () => true }).write({}))
})
test('controller lands and fixed step limits catch-up work', () => {
  const b = controller(() => 0, { g: 18 }),
    tick = fixedStep((dt) => b.step(dt, {}))
  b.step(1 / 60, { jump: true })
  tick(1)
  assert.ok(b.p.y > 0)
  for (let i = 0; i < 60; i++) tick(1 / 60)
  assert.ok(b.p.grounded)
  assert.equal(b.p.y, 0)
})

test('both game entry points follow the canonical motion implementation', async () => {
  const { readFile } = await import('node:fs/promises')
  const canonical = await import('../engine/physics/motion.mjs')
  const legacy = await import('../game/systems/motion.mjs')
  for (const key of Object.keys(canonical)) assert.equal(legacy[key], canonical[key])
  const source = (path) => readFile(new URL(path, import.meta.url), 'utf8')
  assert.equal(
    await source('../teluk-bara/lib/motion.mjs'),
    await source('../engine/physics/motion.mjs'),
  )
})
test('Khronos model metadata resolves to the right upstream folders', async () => {
  const { readFile } = await import('node:fs/promises')
  for (const name of ['Fox', 'RiggedFigure', 'RiggedSimple']) {
    const doc = await readFile(
      new URL('../licenses/' + name + '.md', import.meta.url),
      'utf8',
    )
    assert.ok(doc.includes('Models/' + name + '/screenshot/screenshot.'))
    for (const m of doc.matchAll(/\]\(([^)]+)\)/g)) assert.ok(m[1].startsWith('https://'))
    assert.match(doc, /## Legal/)
  }
})

import { projectile, tickProjectile, areaDamage, combo, defend } from '../systems/combat/index.mjs'
test('ranged combat resolves first contact, area, combo limit and defensive windows', () => {
  const p = { ...character(), x: 0, z: 0, yaw: 0 }
  const a = npc(0, 0, 2), b = npc(1, 0, 5)
  const arrow = projectile(p, { speed: 60, range: 10, power: 8 })
  assert.equal(tickProjectile(arrow, 0.2, [b,a]), a)
  assert.equal(a.hp, 40)
  assert.equal(tickProjectile(arrow, 1, [b]), null)
  assert.deepEqual(areaDamage(p, [p,a,b], { radius: 6, power: 10 }), [b])
  const chain = {}
  assert.deepEqual([0,.2,.4,.6,2].map(t => combo(chain,t,{window:.5,limit:3,bonus:4})), [0,4,8,0,0])
  const guard = { cost: 5, duration: .2, recovery: .3 }
  assert.ok(defend(p, 'dodge', guard))
  assert.ok(!hurt(p, 25))
  tickCombat(p,.25)
  assert.ok(hurt(p, 25))
  tickCombat(p,.5)
  assert.ok(defend(p, 'parry', guard))
  assert.ok(!hurt(p, 10, null, b))
  assert.ok(b.cool > 0)
})
