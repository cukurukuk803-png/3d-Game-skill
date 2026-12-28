// Called by generator.py against the ACTUAL exported project, never the kit's copy.
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = pathToFileURL(process.argv[2] + '/')
const { config: c } = await import(new URL('data/config.mjs', dir))
const { game } = await import(new URL('src/gameplay.mjs', dir))
const m = new Map()
const store = {
  setItem: (k, v) => m.set(k, v),
  getItem: (k) => m.get(k),
  removeItem: (k) => m.delete(k),
}
const g = game(c, store),
  p = g.state.player,
  q = g.state.quest
const tick = (n = 1, keys = {}) => {
  for (let i = 0; i < n; i++) g.step(1 / 60, keys)
}
assert.ok(g.save())
p.x += 3
assert.ok(g.load())
assert.equal(p.x, c.spawn[0])
const [key] = m.keys(),
  bad = JSON.parse(m.get(key))
bad.data.quest.id = 'wrong'
m.set(key, JSON.stringify(bad))
assert.equal(g.load(), false)
g.clear()
function visit({ x, y, z }, cmd = { use: true }) {
  Object.assign(p, { x, y, z, vx: 0, vz: 0, vy: 0, grounded: true })
  tick(1, cmd)
}
const loser = game(c, store)
switch (c.preset) {
  case 'rpg': {
    const enemy = g.state.npcs[0]
    enemy.x = p.x
    enemy.z = p.z - 1.3
    tick(1, { attack: true })
    tick(15)
    assert.ok(enemy.hp < 48)
    for (const t of g.targets) visit(t)
    assert.ok(m.has(key))
    assert.ok(g.load())
    visit(g.home)
    assert.ok(g.choose(Object.keys(c.quest.rewards)[0]))
    assert.ok(!g.choose('other'))
    loser.state.player.hp = 0
    loser.step(1 / 60)
    break
  }
  case 'platformer': {
    assert.equal(c.lives, 2)
    tick(7, { z: -1 })
    tick(1, { z: -1, jump: true })
    tick(55, { z: -1 })
    assert.equal(q.done.length, 1)
    assert.ok(g.load())
    tick(90, { x: 1 })
    assert.equal(g.state.extra.lives, 1)
    assert.ok(Math.abs(p.z - g.targets[0].z) < 0.01)
    for (const t of g.targets.slice(1)) visit(t)
    for (let n = 0; n < 500; n++) loser.step(1 / 60, { x: 1 })
    break
  }
  case 'open-world': {
    assert.equal(c.seconds, 80)
    visit(g.targets[1])
    assert.equal(q.done.length, 0)
    for (const t of g.targets) visit(t)
    assert.ok(g.load())
    assert.equal(g.next().id, 'home')
    visit(g.home)
    loser.step(c.seconds)
    break
  }
  case 'racing': {
    assert.equal(c.laps, 3)
    tick(35, { z: -1 })
    assert.ok(p.z < c.spawn[1] - 1)
    for (let n = 0; n < c.laps; n++) for (const t of g.targets) visit(t)
    loser.step(c.seconds)
    break
  }
  case 'shooter': {
    assert.equal(c.ammo, 12)
    for (const n of g.state.npcs) {
      p.yaw = Math.atan2(n.x - p.x, n.z - p.z)
      tick(1, { attack: true })
      tick(20)
    }
    loser.state.player.yaw = 0
    for (let i = 0; i < 400; i++) loser.step(1 / 60, { attack: true })
    break
  }
  case 'puzzle': {
    assert.equal(c.mistakes, 4)
    for (const n of c.sequence) visit(g.targets[n - 1])
    for (let i = 0; i < c.mistakes; i++) {
      Object.assign(loser.state.player, loser.targets[0])
      loser.step(1 / 60, { use: true })
    }
    break
  }
  case 'blank': {
    tick(90, { z: -1 })
    for (let i = 0; i < 80; i++) loser.step(1 / 60, { z: 1 })
    break
  }
  default:
    assert.fail('missing test for ' + c.preset)
}
assert.equal(g.state.result, 'win')
assert.equal(loser.state.result, 'lost')
assert.equal(g.save(), false)
