import { Game, trafficAt, border, tasks } from './sim.mjs'
const key = (mode) => 'teluk-bara/v1/' + mode
const timers = ['t', 'safe', 'hit', 'capture', 'clock', 'shake', 'elapsed']
const number = (x, min = -1e8, max = 1e8) => Number.isFinite(x) && x >= min && x <= max
const point = (o) =>
  o && number(o.x, -border - 2, border + 2) && number(o.z, -border - 2, border + 2)
function copyNumbers(dest, src, fields) {
  for (const k of fields) {
    if (!number(src[k])) throw Error('Invalid number')
    dest[k] = src[k]
  }
}
export function restore(store, mode, notify) {
  try {
    const raw = store.getItem(key(mode))
    if (!raw || raw.length > 64000) return null
    const s = JSON.parse(raw),
      g = new Game(mode, notify)
    if (s.version !== 1 || s.mode !== mode || !['free', 'story'].includes(mode))
      return null
    if (
      !Number.isInteger(s.level) ||
      s.level < 0 ||
      s.level >= tasks.length ||
      (mode === 'free' && s.level !== 0)
    )
      return null
    if (
      !Number.isSafeInteger(s.cash) ||
      s.cash < 0 ||
      !Number.isInteger(s.alert) ||
      !number(s.alert, 0, 2)
    )
      return null
    if (
      !number(s.yaw) ||
      !number(s.pitch, -1, 1) ||
      !timers.every((k) => number(s[k], 0)) ||
      !point(s.person)
    )
      return null
    if (
      !Array.isArray(s.cars) ||
      s.cars.length !== g.cars.length ||
      !Array.isArray(s.taken) ||
      s.taken.length !== g.loot.length
    )
      return null
    if (s.ride !== null && (!Number.isInteger(s.ride) || !g.cars[s.ride])) return null
    if (
      !Array.isArray(s.cops) ||
      s.cops.length !== s.alert ||
      s.cops.some((c) => !point(c) || !number(c.yaw) || !number(c.speed))
    )
      return null
    g.cops = s.cops.map(({ x, z, yaw, speed }) => ({ x, z, yaw, speed, type: 1 }))
    copyNumbers(g, s, [...timers, 'alert', 'level', 'cash'])
    copyNumbers(g.person, s.person, Object.keys(g.person))
    for (const car of g.cars) {
      const row = s.cars[car.id]
      if (!point(row) || !number(row.hp, 0, 100) || !number(row.boost, 0, 100))
        return null
      copyNumbers(car, row, [
        'x',
        'z',
        'yaw',
        'angle',
        'speed',
        'side',
        'boost',
        'hp',
        'lean',
        'steer',
        'slip',
      ])
      car.brake = !!row.brake
    }
    g.ride = s.ride === null ? null : g.cars[s.ride]
    if (!s.taken.every((v) => typeof v === 'boolean')) return null
    g.loot.forEach((a, i) => (a.taken = s.taken[i]))
    g.collected = s.taken.filter(Boolean).length
    if (point(s.pin)) g.pin = { x: s.pin.x, z: s.pin.z }
    for (const c of g.traffic) trafficAt(c, g.t)
    return { game: g, yaw: s.yaw, pitch: s.pitch }
  } catch {
    return null
  }
}
export function persist(store, g, yaw = 0, pitch = 0) {
  if (g.result) return false
  const state = {
    version: 1,
    mode: g.mode,
    level: g.level,
    cash: g.cash,
    alert: g.alert,
    cars: g.cars,
    ride: g.ride?.id ?? null,
    person: g.person,
    cops: g.cops,
    pin: g.pin,
    taken: g.loot.map((l) => l.taken),
    yaw,
    pitch,
  }
  for (const k of timers) state[k] = g[k]
  try {
    const raw = JSON.stringify(state)
    if (!restore({ getItem: () => raw }, g.mode)) return false
    store.setItem(key(g.mode), raw)
    return true
  } catch {
    return false
  }
}
