import { session } from './session.mjs'
import { grant } from '../systems/character/index.mjs'
import { exchange } from '../systems/inventory/index.mjs'
import { tickCombat, strike, hurt } from '../systems/combat/index.mjs'
import { ready, claim } from '../systems/quests/index.mjs'
import { think, distance } from '../systems/npc-ai/index.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    active: ({ q, home, remaining }) => (ready(q) ? [home] : remaining()),
    choose({ near, p, q, state, finish }, branch) {
      if (near()?.id !== 'home' || !claim(q, branch, p, state.rep, cfg.quest.rewards))
        return false
      finish(true)
      return true
    },
    step({ p, state, height, emit, near, finish, mark }, dt, input) {
      if (input.attack) {
        const closest = state.npcs
          .filter((n) => n.hp > 0 && distance(n, p) < 3.4)
          .sort((a, b) => distance(a, p) - distance(b, p))[0]
        if (strike(p) && closest) p.yaw = Math.atan2(closest.x - p.x, closest.z - p.z)
      }
      tickCombat(p, dt, state.npcs)
      if (!p.hp) return finish(false)
      for (const a of state.npcs) {
        if (a.hp <= 0) {
          if (!a.rewarded) {
            a.rewarded = true
            grant(p, 40)
            emit('defeat')
          }
          continue
        }
        if (distance(a, p) > 48) continue
        a.y = height(a.x, a.z)
        think(a, p, dt, {
          hour: state.hour,
          noise: input.sprint ? 8 : p.cool > 0 ? 12 : 1,
          neighbors: state.npcs,
          offset: a.id,
        })
        if (a.state === 'attack' && a.cool === 0 && Math.abs(a.y - p.y) < 1.5) {
          a.cool = 1.5
          if (hurt(p, 9)) emit('ouch')
        }
        if (!p.hp) return finish(false)
      }
      if (input.use) {
        const t = near()
        if (!t) return
        if (t.id === 'home') {
          emit('dialogue')
          return
        }
        if (exchange(p.bag, { [cfg.quest.progressItem]: 1 }) && mark(t)) grant(p, 30)
      }
    },
  })
}
