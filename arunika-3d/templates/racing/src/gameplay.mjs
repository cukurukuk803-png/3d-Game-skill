import { session, count } from './session.mjs'
import { clamp } from '../engine/physics/motion.mjs'
import { distance } from '../systems/npc-ai/index.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ lap: 1, speed: 0 }),
    valid: (s) =>
      count(s.extra.lap, cfg.laps) &&
      s.extra.lap > 0 &&
      Number.isFinite(s.extra.speed) &&
      Math.abs(s.extra.speed) <= cfg.speed &&
      s.quest.done.length < cfg.beacons.length,
    status: ({ state }, t) =>
      t('lap') +
      ' ' +
      state.extra.lap +
      '/' +
      cfg.laps +
      ' · ' +
      Math.round(Math.abs(state.extra.speed) * 3.6) +
      ' km/h',
    drive({ state, p }, dt, input) {
      const e = state.extra,
        gas = clamp(-(input.z || 0), -1, 1)
      const braking = gas * e.speed < 0
      e.speed = clamp(
        e.speed + gas * (braking ? 22 : 11) * dt,
        -cfg.speed * 0.45,
        cfg.speed,
      )
      if (!gas) e.speed *= Math.exp(-1.8 * dt)
      p.yaw += clamp(input.x || 0, -1, 1) * clamp(e.speed / 4, -1, 1) * 2.4 * dt
      p.vx = -Math.sin(p.yaw) * e.speed
      p.vz = Math.cos(p.yaw) * e.speed
      p.x += p.vx * dt
      p.z += p.vz * dt
    },
    step({ p, state, q, next, mark, finish }) {
      if (Math.max(Math.abs(p.x), Math.abs(p.z)) > cfg.limit - 1) return finish(false)
      if (distance(p, next()) < 3.5 && mark(next()) && q.done.length === q.goals.length) {
        if (state.extra.lap === cfg.laps) return finish(true)
        state.extra.lap++
        q.done = []
      }
    },
  })
}
