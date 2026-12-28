import * as T from '../../vendor/three.mjs'
import { clamp } from '../physics/motion.mjs'
export function chase(
  camera,
  height,
  { distance = 4.5, lift = 1.8, look = 0.8, lag = 8 } = {},
) {
  const goal = new T.Vector3(),
    focus = new T.Vector3()
  return (p, yaw, dt, snap = false) => {
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    goal.set(p.x + distance * dx, p.y + lift, p.z + distance * dz)
    for (let i = 1; i <= 8; i++) {
      let k = i / 8
      const floor = height(p.x + distance * dx * k, p.z + distance * dz * k) + 0.35
      goal.y = Math.max(goal.y, p.y + look + (floor - p.y - look) / k)
    }
    camera.position.lerp(goal, snap ? 1 : 1 - Math.exp(-lag * dt))
    camera.position.y = Math.max(
      camera.position.y,
      height(camera.position.x, camera.position.z) + 0.32,
    )
    camera.lookAt(focus.set(p.x - dx * 1.2, p.y + look, p.z - dz * 1.2))
  }
}
// Key t dalam detik. cut=true berarti potong tepat saat mencapai key tersebut.
export function sequence(camera, keys, { cue = () => {}, done = () => {} } = {}) {
  if (
    keys.length < 2 ||
    keys[0].t !== 0 ||
    keys.some((k, i) => i && k.t <= keys[i - 1].t)
  )
    throw new Error('Urutkan key mulai t=0')
  let t = 0,
    idx = 0,
    ended = false,
    last = -1
  const pos = new T.Vector3(),
    target = new T.Vector3()
  function advance(dt, skip = false) {
    if (ended) return
    t = skip ? keys.at(-1).t : Math.min(t + Math.max(0, dt), keys.at(-1).t)
    while (idx + 1 < keys.length && keys[idx + 1].t <= t) idx++
    while (last < idx) {
      const k = keys[++last]
      if (k.cue && (!skip || k.essential)) cue(k.cue)
    }
    const a = keys[idx],
      b = keys[idx + 1] || a,
      u = b.cut || a === b ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1),
      s = u * u * (3 - 2 * u)
    camera.position.fromArray(a.pos).lerp(pos.fromArray(b.pos), s)
    camera.lookAt(target.fromArray(a.look).lerp(pos.fromArray(b.look), s))
    camera.fov = T.MathUtils.lerp(a.fov ?? 55, b.fov ?? 55, s)
    camera.updateProjectionMatrix()
    if (a === b) {
      ended = true
      done(skip)
    }
  }
  return {
    advance,
    skip: () => advance(0, true),
    get ended() {
      return ended
    },
  }
}
