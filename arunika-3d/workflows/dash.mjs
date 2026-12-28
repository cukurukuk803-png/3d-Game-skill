import { session } from './session.mjs'
import { distance } from '../systems/npc-ai/index.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ cooldown: 0 }),
    valid: (s) =>
      Number.isFinite(s.extra.cooldown) &&
      s.extra.cooldown >= 0 &&
      s.extra.cooldown <= cfg.dashDelay,
    status: ({ state }, t) =>
      state.extra.cooldown > 0 ? state.extra.cooldown.toFixed(1) + ' s' : t('use'),
    step({ p, state, next, mark, finish }, dt, input) {
      const e = state.extra
      e.cooldown = Math.max(0, e.cooldown - dt)
      if (input.use && !e.cooldown) {
        // This example uses the flat, obstacle-free blank arena.
        p.x += Math.sin(p.yaw) * cfg.dashDistance
        p.z += Math.cos(p.yaw) * cfg.dashDistance
        e.cooldown = cfg.dashDelay
      }
      if (Math.max(Math.abs(p.x), Math.abs(p.z)) > cfg.bounds) return finish(false)
      if (distance(p, next()) <= 1.1 && mark(next())) finish(true)
    },
  })
}
