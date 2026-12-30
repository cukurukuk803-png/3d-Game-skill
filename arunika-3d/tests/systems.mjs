import test from 'node:test'
import assert from 'node:assert/strict'
import { motor, gravity, fixedStep, radialGravity } from '../game/systems/motion.mjs'
import { rigidWorld } from '../game/systems/bodies.mjs'
import {
  route,
  brain,
  vitals,
  inventory,
  dialogue,
  barks,
  checkpoint,
} from '../game/systems/play.mjs'
import { sequence, chase } from '../game/systems/director.mjs'
import { lipSync } from '../game/systems/audio.mjs'
import { seed } from '../game/systems/valley.mjs'
import { actor } from '../game/systems/actor.mjs'
import { localSearch } from '../scripts/asset-scout.mjs'
import * as T from '../vendor/three.mjs'
import { obstacles, ground } from '../pipelines/terrain/index.mjs'
import fs from 'node:fs'
test('Sketchfab props keep objectives and spawn points accessible in every preset', () => {
  const root = new URL('../templates/', import.meta.url)
  const presets = fs.readdirSync(root).map(dir => new URL(dir + '/preset.json', root))
    .filter(file => fs.existsSync(file))
  assert.equal(presets.length, 12)
  for (const file of presets) {
    const cfg = JSON.parse(fs.readFileSync(file))
    const height = cfg.surface === 'hills' ? ground(cfg.seed) : () => 0
    const field = obstacles({...cfg, sketchfab:true}, height)
    const models = field.fixed.filter(o => o.key)
    assert.deepEqual(models.map(o=>o.key), ['environment','prop'])
    for (const {x,z,radius,key} of models) {
      for (const [a,b] of [cfg.spawn, cfg.home, ...cfg.beacons, ...cfg.enemies]) {
        assert.ok(Math.hypot(x-a,z-b) >= 3.6, file.pathname + ' ' + key)
      }
      const body = {x:x+2,z}
      field.move(body, {x:x-2,z})
      assert.ok(body.x <= x-radius-.36+1e-6, file.pathname + ' ' + key)
    }
  }
})
test('deterministic step, cap pause', () => {
  for (const hz of [24, 30, 60, 90, 120, 144]) {
    let steps = 0
    const f = fixedStep(() => steps++)
    for (let i = 0; i < hz; i++) f(1 / hz)
    assert.equal(steps, 60)
    f(8)
    assert.equal(steps, 66)
  }
})
test('jump apex, landing, no double jump', () => {
  for (const g of Object.values(gravity)) {
    const c = motor(() => 0, { g, jump: 1.5 })
    c.leap()
    let apex = 0
    for (let i = 0; i < 240; i++) {
      if (i === 9) c.leap()
      apex = Math.max(apex, c.step(1 / 60).y)
    }
    assert(Math.abs(apex - 1.5) < 0.005)
    assert(c.p.grounded)
  }
  assert.deepEqual(radialGravity([0, 2, 0], [0, 0, 0], 9), [0, -9, 0])
})
test('slopes, obstacles, diagonal speed', () => {
  const c = motor(() => 0, { blocks: [{ x: 2, z: 0, radius: 0.5 }] })
  for (let i = 0; i < 180; i++) c.step(1 / 60, { x: 1 })
  assert(c.p.x <= 1.201)
  const d = motor((x) => 5 * x)
  for (let i = 0; i < 120; i++) d.step(1 / 60, { x: 1 })
  assert(d.p.x < 0.1)
  const e = motor(() => 0)
  for (let i = 0; i < 60; i++) e.step(1 / 60, { x: 1, z: 1 })
  assert(Math.hypot(e.p.vx, e.p.vz) <= 4.0001)
})
test('Cannon rest contact', () => {
  const r = rigidWorld()
  r.box([20, 1, 20], [0, -0.5, 0])
  const b = r.sphere(0.5, [0, 4, 0], 1)
  for (let i = 0; i < 240; i++) r.update(1 / 60)
  assert(Math.abs(b.position.y - 0.5) < 0.01)
  r.remove(b)
  assert.equal(r.world.bodies.length, 1)
})
test('camera skip: essential changes applied once', () => {
  const camera = new T.PerspectiveCamera(),
    log = []
  const f = sequence(
    camera,
    [0, 1, 2].map((t) => ({
      t,
      pos: [t, 2, 3],
      look: [0, 0, 0],
      cue: String(t),
      essential: t === 2,
    })),
    { cue: (s) => log.push(s), done: () => log.push('end') },
  )
  f.advance(0.5)
  assert.equal(camera.position.x, 0.5)
  f.skip()
  f.skip()
  assert.deepEqual(log, ['0', '2', 'end'])
  assert.equal(camera.position.x, 2)
  chase(camera, () => 1)({ x: 1, y: 1, z: 2 }, 0, 0.01, true)
  assert(camera.position.y > 1)
})
test('path around wall, AI memory', () => {
  assert.equal(
    route(
      [0, 0],
      [2, 0],
      (x, y) => x >= 0 && x < 3 && y >= 0 && y < 3 && !(x === 1 && y === 0),
    ).length,
    5,
  )
  const npc = brain([{ x: 0, z: 0 }]),
    p = { x: 1, z: 2 }
  assert.equal(npc(0, p, p, true).state, 'chase')
  assert.equal(npc(1, p, p, false).state, 'search')
  assert.equal(npc(2, p, p, false).state, 'patrol')
})
test('inventory, hp, save fallback', () => {
  const a = inventory(1)
  assert(a.change('key', 1))
  assert(!a.change('rock', 2))
  assert(!a.change('key', -2))
  const hp = vitals()
  hp.hit(10)
  hp.hit(10)
  assert.equal(hp.hp, 90)
  hp.tick(1)
  hp.hit(100)
  assert.equal(hp.hp, 0)
  assert.equal(checkpoint('none').load(2), 2)
})
test('dialogue, joke cooldown, mouth', () => {
  const n = dialogue({
    start: { options: [{ need: 'hasKey' }, { set: 'hasKey', next: 'end' }] },
    end: { options: [] },
  })
  assert.equal(n.read().options.length, 1)
  n.choose(0)
  assert(n.flags.hasKey)
  const bark = barks(
    [
      { id: 1, event: 'lost', text: 'A' },
      { id: 2, event: 'lost', text: 'B' },
    ],
    15,
  )
  assert.equal(bark('lost', 1), 'A')
  assert.equal(bark('lost', 2), undefined)
  assert.equal(bark('lost', 17), 'B')
  const m = { morphTargetDictionary: { open: 0 }, morphTargetInfluences: [0] }
  lipSync(m, [{ start: 0, end: 0.5, value: 'A' }], 0.2, { A: 'open' })
  assert.equal(m.morphTargetInfluences[0], 1)
})
test('independent animation and deterministic world', () => {
  const a = actor({ scene: new T.Group(), animations: [new T.AnimationClip('A', 1, [])] })
  a.play('A')
  a.update(0.5)
  assert.equal(a.mixer.time, 0.5)
  assert.throws(() => a.play('B'))
  a.dispose()
  assert.equal(seed(0)(), seed(0)())
})
test('local mode has rigs, clips, PBR and readable files', async () => {
  const a = await localSearch('', { kind: 'rig' })
  assert.equal(a.total, 17)
  assert.equal((await localSearch('sketchfab')).total, 22)
  assert.equal((await localSearch('sketchfab', { kind: 'rig' })).total, 4)
  assert.equal(
    a.results.reduce((n, r) => n + r.clips.length, 0),
    777,
  )
  for (const x of a.results)
    assert(x.clips.length && x.joints && fs.existsSync(x.absolutePath))
  assert.equal((await localSearch('rubah')).total, 1)
  assert.equal((await localSearch('', { kind: 'pbr' })).total, 8)
})
test('Rapier 3D WASM init and falling body', async () => {
  const R = await import('../vendor/rapier3d-compat.mjs')
  const warnings = []
  const report = console.warn
  try {
    console.warn = (...args) => {
      warnings.push(args.join(' '))
      report(...args)
    }
    await R.init()
  } finally {
    console.warn = report
  }
  assert.ok(!warnings.some((x) => x.includes('deprecated parameters')))
  const world = new R.World({ x: 0, y: -9.81, z: 0 })
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0, 3, 0))
  world.createCollider(R.ColliderDesc.ball(0.5), body)
  for (let i = 0; i < 15; i++) world.step()
  assert(body.translation().y < 3)
  world.free()
})
