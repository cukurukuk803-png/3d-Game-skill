// Meter, detik, +Y atas. Motor untuk heightfield statis + rintangan silinder.
export const gravity = { earth: 9.81, moon: 1.62, mars: 3.71, arcade: 18 }
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
export function fixedStep(sim, step = 1 / 60, maxSteps = 6) {
  if (!(step > 0 && Number.isInteger(maxSteps) && maxSteps > 0))
    throw new RangeError('step')
  let acc = 0
  return (dt) => {
    acc += clamp(dt, 0, maxSteps * step)
    while (acc + 1e-10 >= step) {
      sim(step)
      acc -= step
    }
    return Math.max(0, acc / step)
  }
}
export function motor(
  height,
  {
    x = 0,
    z = 0,
    speed = 4,
    g = gravity.earth,
    jump = 1.1,
    radius = 0.3,
    bounds = 24,
    blocks = [],
    maxSlope = 48,
  } = {},
) {
  const p = { x, z, y: height(x, z), vx: 0, vz: 0, vy: 0, grounded: true, yaw: Math.PI }
  let grace = 0.1,
    buffer = 0
  return {
    p,
    reset() {
      grace = p.grounded ? 0.1 : 0
      buffer = 0
    },
    leap() {
      buffer = 0.13
    },
    step(dt, input = {}) {
      const ax = input.x || 0,
        az = input.z || 0,
        k = Math.max(1, Math.hypot(ax, az)),
        v = speed * (input.sprint ? 1.65 : 1)
      p.vx = damp(p.vx, (ax * v) / k, p.grounded ? 16 : 4, dt)
      p.vz = damp(p.vz, (az * v) / k, p.grounded ? 16 : 4, dt)
      grace = p.grounded ? 0.1 : Math.max(0, grace - dt)
      if (buffer > 0 && grace > 0) {
        p.vy = Math.sqrt(2 * g * jump)
        grace = buffer = 0
        p.grounded = false
      }
      buffer = Math.max(0, buffer - dt)
      let x = clamp(p.x + p.vx * dt, -bounds, bounds),
        z = clamp(p.z + p.vz * dt, -bounds, bounds)
      for (const b of blocks) {
        if (b.top != null && p.y > b.top) continue
        let dx = x - b.x,
          dz = z - b.z,
          d = Math.hypot(dx, dz),
          r = radius + b.radius
        if (d >= r) continue
        if (!d) {
          dx = 1
          d = 1
        }
        x = b.x + (dx * r) / d
        z = b.z + (dz * r) / d
        const vn = Math.min(0, (dx * p.vx + dz * p.vz) / d)
        p.vx -= (dx * vn) / d
        p.vz -= (dz * vn) / d
      }
      const dy = height(x, z) - height(p.x, p.z)
      if (
        dy >
          Math.tan((maxSlope * Math.PI) / 180) * Math.hypot(x - p.x, z - p.z) + 0.001 &&
        height(x, z) > p.y + 0.001
      ) {
        p.vx = p.vz = 0
      } else {
        p.x = x
        p.z = z
      }
      const floor = height(p.x, p.z)
      p.y += p.vy * dt - (g * dt * dt) / 2
      p.vy -= g * dt
      p.grounded = p.y <= floor || (p.grounded && p.y - floor < 0.17 && p.vy <= 0)
      if (p.grounded) {
        p.y = floor
        p.vy = 0
      }
      if (Math.hypot(p.vx, p.vz) > 0.08) {
        const delta = Math.atan2(p.vx, p.vz) - p.yaw
        p.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-18 * dt))
      }
      return p
    },
  }
}
export function radialGravity(position, center, strength = 9.81) {
  const a = center.map((v, i) => v - position[i]),
    r = Math.hypot(...a)
  return a.map((v) => (v * strength) / (r || 1))
}
