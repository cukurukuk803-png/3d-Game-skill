// Compatibility for earlier Jejak Senja API consumers.
export { route, brain } from '../../systems/npc-ai/grid.mjs'
export { dialogue, barks } from '../../systems/dialogue/index.mjs'
export function inventory(capacity = 8) {
  const bag = new Map()
  return {
    bag,
    change(id, n) {
      const x = (bag.get(id) || 0) + n
      if (
        !Number.isInteger(x) ||
        x < 0 ||
        (!bag.has(id) && x > 0 && bag.size >= capacity)
      )
        return false
      if (x) bag.set(id, x)
      else bag.delete(id)
      return true
    },
  }
}
export function vitals(max = 100, invuln = 0.4) {
  let hp = max,
    lock = 0
  return {
    get hp() {
      return hp
    },
    hit(n) {
      if (lock > 0 || hp === 0 || n <= 0) return false
      hp = Math.max(0, hp - n)
      lock = invuln
      return true
    },
    tick(dt) {
      lock = Math.max(0, lock - dt)
    },
    heal(n) {
      hp = Math.min(max, hp + Math.max(0, n))
    },
  }
}
export function checkpoint(name, version = 1) {
  const key = 'arunika/' + name
  return {
    save(data) {
      try {
        localStorage.setItem(key, JSON.stringify({ version, data }))
        return true
      } catch {
        return false
      }
    },
    load(fallback) {
      try {
        const s = JSON.parse(localStorage.getItem(key))
        if (s?.version === version) return s.data
      } catch {}
      return fallback
    },
    clear() {
      try {
        localStorage.removeItem(key)
      } catch {}
    },
  }
}
