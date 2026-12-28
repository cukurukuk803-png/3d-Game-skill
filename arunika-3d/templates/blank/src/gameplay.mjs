import { session } from './session.mjs'
import { distance } from '../systems/npc-ai/index.mjs'
export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    step({ p, next, mark, remaining, finish }) {
      if (Math.max(Math.abs(p.x), Math.abs(p.z)) > cfg.bounds) return finish(false)
      if (distance(p, next()) <= 1.1 && mark(next()) && !remaining().length) finish(true)
    },
  })
}
