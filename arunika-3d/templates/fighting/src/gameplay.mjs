import { session, count } from './session.mjs'
import { distance } from '../systems/npc-ai/index.mjs'
import { combo, strike, tickCombat, defend, hurt } from '../systems/combat/index.mjs'

export function game(cfg, storage, emit) {
  const reset = () => ({ count: 0, last: 0 })
  return session(cfg, storage, emit, {
    initial: () => ({ losses: 0, chain: reset(), bonus: 0 }),
    valid: ({ extra: e, time, quest }) => count(e.losses, 1) && quest.done.length < 2 &&
      count(e.chain.count, cfg.chain.limit) && Number.isFinite(e.chain.last) &&
      e.chain.last >= 0 && e.chain.last <= time && count(e.bonus, cfg.chain.bonus * (cfg.chain.limit - 1)),
    active: () => [],
    next: ({ state }) => state.npcs[0],
    status: ({ state, p }, t) =>
      'HP ' + Math.ceil(p.hp) + ' · ' + t('enemy') + ' ' + state.npcs[0].hp +
      ' · ' + state.quest.done.length + '–' + state.extra.losses,
    step({ p, state, q, targets, mark, finish }, dt, input) {
      const n = state.npcs[0], e = state.extra, d = distance(n, p)
      n.cool = Math.max(0, n.cool - dt)
      n.hit = Math.max(0, n.hit - dt)
      n.yaw = Math.atan2(p.x - n.x, p.z - n.z)
      p.yaw = Math.atan2(n.x - p.x, n.z - p.z)
      if (input.use) defend(p, 'parry', cfg.parry)
      if (input.attack && strike(p, cfg.move)) {
        e.bonus = combo(e.chain, state.time, cfg.chain)
        emit?.('swing')
      }
      tickCombat(p, dt, [n], { ...cfg.move, power: cfg.move.power + e.bonus })
      if (n.hp && !n.hit) {
        if (d > cfg.hitRange) {
          n.x += Math.sin(n.yaw) * dt * cfg.enemySpeed
          n.z += Math.cos(n.yaw) * dt * cfg.enemySpeed
        } else if (!n.cool) {
          n.cool = cfg.enemyDelay
          if (hurt(p, cfg.enemyPower, null, n)) emit?.('ouch')
        }
      }
      if (n.hp && p.hp) return
      if (!n.hp) mark(targets[q.done.length])
      else e.losses++
      if (q.done.length === 2 || e.losses === 2) return finish(q.done.length === 2)
      Object.assign(p, { x: cfg.spawn[0], z: cfg.spawn[1], vx: 0, vz: 0, hp: cfg.hp,
        stamina: 100, swing: 0, cool: 0, hit: 0, parry: 0 })
      Object.assign(n, n.home, { hp: 48, cool: 0, hit: 0 })
      e.chain = reset()
      e.bonus = 0
    },
  })
}
