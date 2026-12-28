import { session, count } from './session.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ lives: cfg.lives }),
    valid: (s) =>
      count(s.extra.lives, cfg.lives) &&
      s.extra.lives > 0 &&
      s.quest.done.length < cfg.platforms.length,
    status: ({ state }, t) => t('lives') + ' × ' + state.extra.lives,
    step({ state, q, p, next, mark, finish, emit }) {
      if (p.y < -3) {
        if (--state.extra.lives <= 0) return finish(false)
        const [x, z, y] = cfg.platforms[q.done.length]
        Object.assign(p, { x, y, z, vy: 0, vx: 0, vz: 0, grounded: true })
        emit('ouch')
        return
      }
      const goal = next()
      if (
        p.grounded &&
        Math.abs(p.y - goal.y) < 0.01 &&
        Math.abs(p.x - goal.x) <= 1.65 &&
        Math.abs(p.z - goal.z) <= 1.65
      ) {
        if (mark(goal) && q.done.length === cfg.beacons.length) finish(true)
      }
    },
  })
}
