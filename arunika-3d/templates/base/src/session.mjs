import { obstacles } from '../pipelines/terrain/index.mjs'
import { physics } from './physics.mjs'
import { character, interactions } from '../systems/character/index.mjs'
import { quest, complete } from '../systems/quests/index.mjs'
import { npc, distance } from '../systems/npc-ai/index.mjs'
import { slot, migrations, validate } from '../systems/save/index.mjs'
import { sea } from '../engine/rendering/index.mjs'

export const count = (n, max) => Number.isInteger(n) && n >= 0 && n <= max

// Shared identity, world coordinates, input and persistence. Rules own the objective.
export function session(cfg, storage, emit = () => {}, rules) {
  const { height, body } = physics(cfg),
    p = body.p
  const field = obstacles(cfg, height)
  const water = sea(-0.56, height)
  Object.assign(p, character(cfg.hp))
  const targets = cfg.beacons.map(([x, z, y], i) => ({
    x,
    z,
    y: y ?? height(x, z),
    id: 'b' + i,
    index: i,
  }))
  const [x, z] = cfg.home,
    home = { x, z, y: height(x, z), id: 'home', range: 3.3 }
  const q = quest(
    cfg.quest.id,
    targets.map((t) => t.id),
  )
  const state = {
    preset: cfg.preset,
    player: p,
    hour: cfg.hour,
    time: 0,
    rep: {},
    quest: q,
    npcs: cfg.enemies.map(([x, z], i) => npc(i, x, z, cfg.faction)),
    extra: rules.initial?.(cfg) ?? {},
    result: null,
  }
  const disk = slot(storage, cfg.projectId + '/' + cfg.preset, {
    version: 3,
    migrations: {
      ...migrations,
      2: (s) => ({ ...s, result: null, extra: rules.initial?.(cfg) ?? {} }),
    },
    check: (s) =>
      validate(s, cfg, rules.valid) &&
      !s.quest.branch &&
      s.player.hp > 0 &&
      (!cfg.seconds || s.time < cfg.seconds),
  })
  function save() {
    return !state.result && disk.write(state)
  }
  function load() {
    const s = disk.load()
    if (!s) return false
    Object.assign(p, s.player)
    Object.assign(q, s.quest)
    Object.assign(state, s, { player: p, quest: q })
    body.reset()
    return true
  }
  function finish(won) {
    if (state.result) return
    state.result = won ? 'win' : 'lost'
    emit('result', state.result)
  }
  function mark(t) {
    if (!t || !complete(q, t.id)) return false
    emit('light')
    return true
  }
  const remaining = () => targets.filter((t) => !q.done.includes(t.id))
  const active = () => rules.active?.(ctx) ?? remaining().slice(0, 1)
  const near = () => interactions(active(), p, 2.5)
  const next = () =>
    rules.next?.(ctx) ??
    [...active()].sort((a, b) => distance(a, p) - distance(b, p))[0] ??
    home
  const ctx = {
    cfg,
    p,
    state,
    q,
    targets,
    home,
    height,
    active,
    near,
    next,
    remaining,
    emit,
    mark,
    finish,
  }
  function step(dt, input = {}) {
    if (state.result) return
    state.time += dt
    state.hour = (state.hour + dt * 0.05) % 24
    if (cfg.seconds != null && state.time >= cfg.seconds) {
      finish(false)
      return
    }
    const before = q.done.length
    const origin = {x:p.x,z:p.z}
    const positions = state.npcs.map(({x,z}) => ({x,z}))
    if (rules.drive) rules.drive(ctx, dt, input)
    else {
      const speed =
        cfg.surface === 'hills' && water.submerged(p, state.time) > 0.09 ? 0.6 : 1
      body.step(dt, {
        x: (input.x || 0) * speed,
        z: (input.z || 0) * speed,
        jump: cfg.actions.includes('jump') && input.jump,
        sprint: cfg.actions.includes('sprint') && input.sprint,
      })
    }
    field.move(p, origin, cfg.surface === 'track' ? 1.25 : .36)
    if (p.grounded && cfg.surface === 'hills') p.y = height(p.x,p.z)
    if (Number.isFinite(input.aim)) p.yaw = input.aim
    p.yaw = Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))
    rules.step(ctx, dt, input)
    state.npcs.forEach((n,i) => field.move(n, positions[i]))
    if (!state.result && before !== q.done.length) emit(save() ? 'checkpoint' : 'fail')
  }
  return {
    step,
    field,
    state,
    targets,
    active,
    near,
    next,
    home,
    height,
    load,
    save,
    clear: disk.clear,
    choose: (key) => !state.result && !!rules.choose?.(ctx, key),
    status: (t) => rules.status?.(ctx, t) ?? '',
    hint: (t) => rules.hint?.(ctx, t) ?? '',
  }
}
