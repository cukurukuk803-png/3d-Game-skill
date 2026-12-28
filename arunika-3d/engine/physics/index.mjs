import { motor } from './motion.mjs'
export { fixedStep, gravity } from './motion.mjs'
// A platform only becomes ground during a downward crossing from above.
export function controller(ground, options, platforms = []) {
  let body
  function floor(x, z) {
    let y = ground(x, z)
    for (const [px, pz, h] of platforms) {
      if (
        Math.abs(x - px) <= 1.65 &&
        Math.abs(z - pz) <= 1.65 &&
        body &&
        body.p.y >= h - 0.04
      )
        y = Math.max(h, y)
    }
    return y
  }
  body = motor(floor, options)
  if (platforms.length) body.p.y = platforms[0][2]
  return {
    p: body.p,
    reset: body.reset,
    step(dt, input) {
      if (input.jump) body.leap()
      return body.step(dt, input)
    },
  }
}
