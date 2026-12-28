export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const sequence =
  (...nodes) =>
  (ctx) =>
    nodes.every((node) => node(ctx))
export const selector =
  (...nodes) =>
  (ctx) =>
    nodes.some((node) => node(ctx))
export const utility = (choices, ctx) =>
  choices.map((a) => [a, a.score(ctx)]).sort((a, b) => b[1] - a[1])[0]?.[0]
export function activity(
  hour,
  schedule = [
    [0, 'sleep'],
    [6, 'eat'],
    [8, 'work'],
    [17, 'patrol'],
    [21, 'sleep'],
  ],
) {
  return [...schedule].reverse().find(([h]) => hour >= h)?.[1] ?? schedule.at(-1)[1]
}
export function perception(
  self,
  p,
  { noise = 0, visible = () => true, view = 13, cone = 2.8 } = {},
) {
  const d = distance(self, p),
    angle = Math.atan2(p.x - self.x, p.z - self.z) - self.yaw
  return {
    d,
    heard: d <= noise,
    seen:
      d <= view && (d < 3.5 || Math.cos(angle) >= Math.cos(cone / 2)) && visible(self, p),
  }
}
export function npc(id, x, z, faction = 'mist') {
  return {
    id,
    x,
    z,
    home: { x, z },
    yaw: 0,
    hp: 48,
    hit: 0,
    cool: 0,
    memory: 0,
    last: { x, z },
    state: 'patrol',
    faction,
  }
}
const act = (state) => (c) => {
  c.self.state = state
  return true
}
const decide = selector(
  sequence((c) => c.self.hp <= 0, act('down')),
  sequence((c) => c.self.hp < 9 && c.info.d < 4, act('flee')),
  sequence((c) => c.info.seen && c.info.d < 1.45, act('attack')),
  sequence((c) => c.self.memory > 0, act('chase')),
  act('patrol'),
)
export function think(
  self,
  player,
  dt,
  {
    hour = 12,
    noise = 0,
    visible,
    neighbors = [],
    moveTo = (a, b) => b,
    offset = 0,
    rep = {},
  } = {},
) {
  self.cool = Math.max(0, self.cool - dt)
  self.hit = Math.max(0, self.hit - dt)
  const routine = activity(hour)
  const info = perception(self, player, {
    visible,
    noise,
    view: routine === 'sleep' ? 4 : 13,
  })
  if ((rep[self.faction] || 0) > 2) {
    self.state = 'friendly'
    return
  }
  if (info.seen || info.heard) {
    self.last = { x: player.x, z: player.z }
    self.memory = 3.5
  } else self.memory = Math.max(0, self.memory - dt)
  decide({ self, info })
  if (self.state === 'down' || self.state === 'attack') return
  let goal = self.last
  if (self.state === 'patrol') {
    if (routine === 'sleep') goal = self.home
    else
      goal = {
        x: self.home.x + Math.cos(hour * 5 + offset) * 2,
        z: self.home.z + Math.sin(hour * 5 + offset) * 2,
      }
  }
  if (self.state === 'flee') goal = { x: 2 * self.x - player.x, z: 2 * self.z - player.z }
  goal = moveTo(self, goal) || self
  let dx = goal.x - self.x,
    dz = goal.z - self.z
  for (const n of neighbors) {
    const d = distance(self, n)
    if (n !== self && n.hp > 0 && d > 0 && d < 1.8) {
      dx += ((self.x - n.x) / d) * 1.4
      dz += ((self.z - n.z) / d) * 1.4
    }
  }
  const d = Math.hypot(dx, dz)
  if (d < 0.1) return
  const step = Math.min(d, dt * (self.state === 'patrol' ? 1 : 2.5))
  self.yaw = Math.atan2(dx, dz)
  self.x += (dx / d) * step
  self.z += (dz / d) * step
}
export function crowd(agents, budget, update) {
  let start = 0
  return (dt) => {
    const count = Math.min(agents.length, budget)
    for (let i = 0; i < count; i++)
      update(agents[(start + i) % agents.length], (dt * agents.length) / count)
    start = (start + count) % Math.max(1, agents.length)
  }
}
