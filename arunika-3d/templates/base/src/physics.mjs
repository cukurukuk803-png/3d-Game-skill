import {controller,fixedStep} from '../engine/physics/index.mjs'
import {ground} from '../pipelines/terrain/index.mjs'
export {fixedStep}
export function physics(cfg){
 const height=ground(cfg.seed)
 return {height,body:controller(height,{x:cfg.spawn[0],z:cfg.spawn[1],speed:cfg.speed,g:19,jump:cfg.jump,bounds:cfg.limit},cfg.platforms)}
}
