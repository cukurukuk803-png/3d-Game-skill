import { exchange } from '../inventory/index.mjs'
import { grant } from '../character/index.mjs'
export function quest(id, goals) {
  return { id, goals: [...goals], done: [], branch: null }
}
export const ready = (q) => q.goals.every((id) => q.done.includes(id))
export function complete(q, id) {
  if (q.branch || !q.goals.includes(id) || q.done.includes(id)) return false
  q.done.push(id)
  return true
}
export function claim(q, choice, p, reputation, options = {}) {
  if (!ready(q) || q.branch || !Object.hasOwn(options, choice)) return false
  const r = options[choice]
  if (
    !Number.isSafeInteger(r.xp) ||
    r.xp < 0 ||
    r.xp > 1e6 ||
    !exchange(p.bag, { [r.item]: 1 })
  )
    return false
  q.branch = choice
  grant(p, r.xp)
  reputation[choice] = (reputation[choice] || 0) + r.rep
  return true
}
