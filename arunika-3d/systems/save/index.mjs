import { items, initialBag, weight } from '../inventory/index.mjs'
import { tree } from '../character/index.mjs'
const object = (x) => !!x && typeof x === 'object' && !Array.isArray(x)
const valid = (n, min, max) => Number.isFinite(n) && n >= min && n <= max
const integer = (n, min = 0, max = 1e6) => Number.isInteger(n) && valid(n, min, max)
const unique = (a) => Array.isArray(a) && new Set(a).size === a.length
function clean(o, depth = 0) {
  if (depth > 20) return false
  if (o === null || typeof o === 'boolean') return true
  if (typeof o === 'number') return Number.isFinite(o)
  if (typeof o === 'string') return o.length < 1024
  return (
    typeof o === 'object' &&
    Object.entries(o).every(
      ([k, v]) =>
        !['__proto__', 'constructor', 'prototype'].includes(k) && clean(v, depth + 1),
    )
  )
}
// Validate the project schema, then let the selected preset check its own counters.
export function validate(s, cfg, extra = () => true) {
  try {
    if (
      !object(s) ||
      !clean(s) ||
      s.preset !== cfg.preset ||
      !valid(s.hour, 0, 24) ||
      !valid(s.time, 0, 1e8)
    )
      return false
    const { player: p, quest: q, npcs, rep } = s,
      b = p.bag
    const point = (a) =>
      valid(a.x, -cfg.limit, cfg.limit) && valid(a.z, -cfg.limit, cfg.limit)
    if (
      !point(p) ||
      !valid(p.y, -50, 100) ||
      !valid(p.yaw, -100, 100) ||
      typeof p.grounded !== 'boolean' ||
      !['vx', 'vy', 'vz'].every((k) => valid(p[k], -100, 100))
    )
      return false
    if (
      !integer(p.level, 1, 1e4) ||
      p.maxHp !== cfg.hp + 5 * (p.level - 1) ||
      !valid(p.hp, 0, p.maxHp) ||
      !valid(p.stamina, 0, 100) ||
      !integer(p.points) ||
      !integer(p.xp, 0, 60 * p.level - 1)
    )
      return false
    if (
      !unique(p.skills) ||
      p.points + p.skills.length !== p.level - 1 ||
      !p.skills.every(
        (k) =>
          Object.hasOwn(tree, k) && (!tree[k].need || p.skills.includes(tree[k].need)),
      )
    )
      return false
    if (
      !Array.isArray(p.effects) ||
      p.effects.length > 32 ||
      p.effects.some(
        (e) => !valid(e.remaining, 0, 600) || !valid(e.hpPerSecond, -100, 100),
      )
    )
      return false
    if (!['cool', 'hit', 'swing'].every((k) => valid(p[k], 0, 60))) return false
    if (
      !object(b) ||
      !object(b.stock) ||
      !object(b.slots) ||
      b.capacity !== initialBag.capacity ||
      !Object.entries(b.stock).every(
        ([id, n]) => Object.hasOwn(items, id) && integer(n, 1, 9999),
      ) ||
      weight(b) > b.capacity
    )
      return false
    if (
      !Object.entries(b.slots).every(
        ([k, v]) => typeof v === 'string' && b.stock[v] && items[v].slot === k,
      )
    )
      return false
    const { id, progressItem, rewards = {}, ordered } = cfg.quest
    const goals = cfg.beacons.map((_, i) => 'b' + i)
    if (
      q.id !== id ||
      JSON.stringify(q.goals) !== JSON.stringify(goals) ||
      !unique(q.done) ||
      !q.done.every((k) => goals.includes(k))
    )
      return false
    if (ordered && q.done.some((k, i) => goals[i] !== k)) return false
    if (
      q.branch !== null &&
      (!Object.hasOwn(rewards, q.branch) || q.done.length !== goals.length)
    )
      return false
    if (progressItem && q.done.length !== (b.stock[progressItem] || 0)) return false
    if (s.result !== null || !object(s.extra) || !extra(s, cfg)) return false
    if (['parry', 'dodge'].some(k => p[k] !== undefined && !valid(p[k], 0, p.cool))) return false
    if (!object(rep) || !Object.values(rep).every((n) => integer(n, -1e5, 1e5)))
      return false
    return (
      Array.isArray(npcs) &&
      npcs.length === cfg.enemies.length &&
      npcs.every(
        (a, i) =>
          a.id === i &&
          point(a) &&
          point(a.last) &&
          point(a.home) &&
          valid(a.hp, 0, 48) &&
          valid(a.memory, 0, 4) &&
          valid(a.hit, 0, 1) &&
          valid(a.cool, 0, 3) &&
          valid(a.yaw, -100, 100) &&
          [undefined, true, false].includes(a.rewarded) &&
          (!a.rewarded || a.hp === 0) &&
          a.faction === cfg.faction,
      )
    )
  } catch {
    return false
  }
}
export function slot(
  storage,
  id,
  { version = 2, migrations = {}, check, maxBytes = 512000 },
) {
  const key = 'arunika/v2/' + id
  const parse = (raw) => {
    if (!raw || raw.length > maxBytes) return null
    let { version: v, data } = JSON.parse(raw)
    if (!integer(v, 1, version) || !clean(data)) return null
    while (v < version) {
      if (!Object.hasOwn(migrations, v)) return null
      data = migrations[v++](data)
    }
    return check(data) ? data : null
  }
  const read = (k) => {
    try {
      return parse(storage.getItem(k))
    } catch {
      return null
    }
  }
  return {
    load: () => read(key) ?? read(key + '.backup'),
    write(data) {
      try {
        if (!check(data)) return false
        const body = JSON.stringify({ version, data })
        if (body.length > maxBytes || !parse(body)) return false
        const old = storage.getItem(key)
        if (old && read(key)) storage.setItem(key + '.backup', old)
        storage.setItem(key, body)
        return true
      } catch {
        return false
      }
    },
    clear() {
      try {
        storage.removeItem(key)
        storage.removeItem(key + '.backup')
        return true
      } catch {
        return false
      }
    },
  }
}
export const migrations = {
  1: (s) => ({
    ...s,
    rep: s.rep || {},
    player: { ...s.player, effects: s.player.effects || [] },
  }),
}
