import { session } from './session.mjs'
import { distance, perception } from '../systems/npc-ai/index.mjs'

export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ battery: cfg.battery, lamp: true, hidden: false }),
    valid: ({ extra: e }) => Number.isFinite(e.battery) && e.battery >= 0 &&
      e.battery <= cfg.battery && typeof e.lamp === 'boolean' && typeof e.hidden === 'boolean',
    active: ({ remaining, home }) => remaining().length ? remaining() : [home],
    hint: ({ q }, t) => q.done.length ? t('exit') : t('keyItem'),
    status: ({ state: { extra: e } }, t) =>
      t(e.hidden ? 'hidden' : e.lamp ? 'lamp' : 'dark') + ' · ' + Math.ceil(e.battery) + ' s',
    step({ state, p, near, mark, finish }, dt, input) {
      const e = state.extra, n = state.npcs[0]
      if (input.attack) e.lamp = !e.lamp
      if (e.lamp) e.battery = Math.max(0, e.battery - dt)
      if (!e.battery) e.lamp = false
      const moving = Math.hypot(p.vx, p.vz) > 0.3
      const info = perception(n, p, { noise: moving ? 10 : 0, view: e.lamp ? 15 : 1 })
      if (info.d <= 0.95) return finish(false)
      e.hidden = !moving && !e.lamp
      if (info.heard || info.seen || e.lamp && info.d < 7) {
        n.last = { x: p.x, z: p.z }
        n.memory = 2
      } else n.memory = Math.max(0, n.memory - dt)
      const goal = n.memory && !e.hidden ? n.last : n.home
      const d = distance(n, goal)
      if (d > 0.01) {
        const fraction = Math.min(1, cfg.huntSpeed * dt / d)
        n.yaw = Math.atan2(goal.x - n.x, goal.z - n.z)
        n.x += (goal.x - n.x) * fraction
        n.z += (goal.z - n.z) * fraction
      }
      const target = near()
      if (input.use && target) {
        if (target.id === 'home') finish(true)
        else mark(target)
      }
    },
  })
}
