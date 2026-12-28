import { controller, fixedStep } from '../engine/physics/index.mjs'
import { ground } from '../pipelines/terrain/index.mjs'
export { fixedStep }
export function physics(cfg) {
  const height =
    cfg.surface === 'sky'
      ? () => -8
      : cfg.surface === 'hills'
        ? ground(cfg.seed)
        : () => 0
  return {
    height,
    body: controller(
      height,
      {
        x: cfg.spawn[0],
        z: cfg.spawn[1],
        speed: cfg.speed,
        g: 19,
        jump: cfg.jump,
        bounds: cfg.limit,
      },
      cfg.platforms,
    ),
  }
}
