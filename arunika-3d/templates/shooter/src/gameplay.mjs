import { session, count } from './session.mjs'
import { distance } from '../systems/npc-ai/index.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ ammo: cfg.ammo }),
    valid: (s) =>
      count(s.extra.ammo, cfg.ammo) &&
      s.extra.ammo > 0 &&
      s.npcs.every((a, i) => s.quest.done.includes('b' + i) === (a.hp === 0)),
    active: () => [],
    next: ({ state, p }) =>
      state.npcs
        .filter((a) => a.hp > 0)
        .sort((a, b) => distance(a, p) - distance(b, p))[0],
    status: ({ state }, t) => t('ammo') + ' × ' + state.extra.ammo,
    step({ p, state, emit, finish, targets, mark }, dt, input) {
      const e = state.extra
      p.cool = Math.max(0, p.cool - dt)
      let hit,
        nearest = 26
      for (const n of state.npcs) {
        if (n.hp <= 0) continue
        const d = distance(p, n)
        if (d < 1.1) return finish(false)
        const dx = (n.x - p.x) / d,
          dz = (n.z - p.z) / d
        n.x -= dx * dt * 1.15
        n.z -= dz * dt * 1.15
        n.y = 0
        n.yaw = Math.atan2(-dx, -dz)
        if (d < nearest && dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw) > 0.955) {
          nearest = d
          hit = n
        }
      }
      if (input.attack && !p.cool) {
        p.cool = 0.32
        e.ammo--
        emit('swing')
        if (hit) {
          hit.hp = 0
          mark(targets[hit.id])
          if (state.quest.done.length === targets.length) return finish(true)
        }
        if (!e.ammo) finish(false)
      }
    },
  })
}
