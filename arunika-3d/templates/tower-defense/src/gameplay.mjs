import { session, count } from './session.mjs'
import { distance } from '../systems/npc-ai/index.mjs'

export function game(cfg, storage, emit) {
  // Fixed build pads cannot obstruct the straight lane.
  const pads = cfg.pads.map(([x, z], index) => ({ x, z, index, id: 'pad' + index }))
  return session(cfg, storage, emit, {
    initial: () => ({ levels: pads.map(() => 0), coins: cfg.coins, base: cfg.baseHp, cooldown: 0 }),
    valid: ({ extra: e, quest }) => Array.isArray(e.levels) && e.levels.length === pads.length &&
      e.levels.every(n => count(n, 3)) && count(e.base, cfg.baseHp) && e.base > 0 &&
      count(e.coins, cfg.coins + quest.done.length * cfg.cost) &&
      Number.isFinite(e.cooldown) && e.cooldown >= 0 && e.cooldown <= 1,
    active: () => pads,
    status: ({ state: { extra: e } }, t) => t('base') + ' ' + e.base + ' · ' + t('coins') + ' ' + e.coins,
    hint: ({ near, state }, t) => {
      const level = state.extra.levels[near()?.index]
      return level === 3 ? 'MAX' : t(level ? 'upgrade' : 'build') + ' · ' + cfg.cost
    },
    step({ state, near, q, mark, targets, finish, home, emit }, dt, input) {
      const e = state.extra, n = state.npcs[0], pad = near()
      if (input.use && pad && e.coins >= cfg.cost && e.levels[pad.index] < 3) {
        e.levels[pad.index]++
        e.coins -= cfg.cost
        emit('light')
      }
      n.z += dt * (cfg.enemySpeed + q.done.length)
      e.cooldown = Math.max(0, e.cooldown - dt)
      n.hit = Math.max(0, n.hit - dt)
      if (!e.cooldown) {
        for (const pad of pads) {
          if (distance(n, pad) > cfg.towerRange || !e.levels[pad.index]) continue
          n.hp = Math.max(0, n.hp - cfg.towerDamage * e.levels[pad.index])
          n.hit = 0.18
          e.cooldown = 0.8
        }
      }
      if (n.hp && n.z < home.z) return
      if (n.hp && --e.base <= 0) return finish(false)
      if (!n.hp) e.coins += cfg.cost
      mark(targets[q.done.length])
      if (q.done.length === cfg.waves) return finish(true)
      Object.assign(n, n.home, { hp: 48, hit: 0 })
    },
  })
}
