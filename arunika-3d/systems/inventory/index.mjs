import { items, initialBag, potion } from '../../data/items.mjs'
export { items, initialBag, potion }
export const bag = (capacity = initialBag.capacity) => ({
  ...structuredClone(initialBag),
  capacity,
})
export function weight(b, defs = items) {
  return Object.entries(b.stock).reduce((w, [id, n]) => w + n * defs[id].weight, 0)
}
export function exchange(b, delta, defs = items) {
  const stock = { ...b.stock }
  for (const [id, n] of Object.entries(delta)) {
    if (!Object.hasOwn(defs, id) || !Number.isSafeInteger(n)) return false
    const count = (stock[id] ?? 0) + n
    if (count < 0 || count > 9999 || (!count && Object.values(b.slots).includes(id)))
      return false
    if (count) stock[id] = count
    else delete stock[id]
  }
  if (weight({ ...b, stock }, defs) > b.capacity) return false
  b.stock = stock
  return true
}
export function equip(b, id, defs = items) {
  const slot = defs[id]?.slot
  if (!slot || !b.stock[id]) return false
  if (b.slots[slot] === id) delete b.slots[slot]
  else b.slots[slot] = id
  return true
}
export function bonus(b, stat, defs = items) {
  return Object.values(b.slots).reduce((sum, id) => sum + (defs[id][stat] || 0), 0)
}
export function drink(p) {
  if (p.hp <= 0 || p.hp >= p.maxHp || !exchange(p.bag, { [potion]: -1 })) return false
  p.hp = Math.min(p.maxHp, p.hp + items[potion].heal)
  return true
}
