// A* empat arah, grid kecil. isOpen juga menentukan batas grid.
export function route(start, goal, isOpen, limit = 4096) {
  const key = ([x, y]) => x + ',' + y,
    h = ([x, y]) => Math.abs(x - goal[0]) + Math.abs(y - goal[1])
  if (!isOpen(...start) || !isOpen(...goal)) return []
  const open = [{ p: start, g: 0, f: h(start) }],
    best = new Map([[key(start), 0]])
  while (open.length && limit-- > 0) {
    open.sort((a, b) => b.f - a.f)
    let n = open.pop()
    if (n.g > best.get(key(n.p))) continue
    if (!h(n.p)) {
      const path = []
      for (; n; n = n.parent) path.unshift(n.p)
      return path
    }
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const p = [n.p[0] + dx, n.p[1] + dy],
        g = n.g + 1
      if (!isOpen(...p) || g >= (best.get(key(p)) ?? Infinity)) continue
      best.set(key(p), g)
      open.push({ p, g, f: g + h(p), parent: n })
    }
  }
  return []
}
export function brain(patrol, { range = 9, forget = 2 } = {}) {
  let index = 0,
    memory = 0,
    last = null
  return (dt, self, target, visible) => {
    const dist = (p) => Math.hypot(p.x - self.x, p.z - self.z)
    if (visible && dist(target) <= range) {
      memory = forget
      last = { x: target.x, z: target.z }
      return { state: 'chase', goal: last }
    }
    memory -= dt
    if (memory > 0 && last) return { state: 'search', goal: last }
    if (!patrol.length) return { state: 'idle', goal: self }
    if (dist(patrol[index]) < 0.4) index = (index + 1) % patrol.length
    return { state: 'patrol', goal: patrol[index] }
  }
}
