import {stat} from '../character/index.mjs'
export const melee={cost:16,delay:.19,recover:.42,range:3.4,arc:2.6,power:19}
export function strike(p,move=melee){
 if(p.hp<=0||p.cool>0||p.stamina<move.cost||p.hit>0)return false
 p.stamina-=move.cost;p.cool=move.delay+move.recover;p.swing=move.delay
 return true
}
export function hurt(p,amount,effect,attacker){
 if(p.dodge>0)return false
 if(p.parry>0){
  if(attacker)attacker.cool=Math.max(attacker.cool||0,p.cool)
  p.parry=0
  return false
 }
 if(p.hp<=0||p.hit>0||!Number.isFinite(amount)||amount<=0)return false
 p.hp=Math.max(0,p.hp-Math.max(1,amount-(p.bag?stat(p,'defense'):0)))
 p.hit=.28
 if(effect&&p.effects)p.effects.push({...effect})
 return true
}
export function tickCombat(p,dt,targets=[],move=melee,onHit=()=>{}){
 if(p.hp<=0)return
 for(const key of ['parry','dodge'])if(p[key]>0)p[key]=Math.max(0,p[key]-dt)
 p.cool=Math.max(0,p.cool-dt);p.hit=Math.max(0,p.hit-dt)
 if(p.cool===0)p.stamina=Math.min(100,p.stamina+18*dt)
 for(const fx of p.effects){
  p.hp=Math.max(0,Math.min(p.maxHp,p.hp+(fx.hpPerSecond||0)*Math.min(fx.remaining,dt)))
  fx.remaining-=dt
 }
 p.effects=p.effects.filter(f=>f.remaining>0)
 if(p.swing<=0||p.hp<=0)return
 p.swing=Math.max(0,p.swing-dt)
 if(p.swing>0)return
 for(const e of targets){
  const x=e.x-p.x,z=e.z-p.z,d=Math.hypot(x,z)
  const front=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  if(d<=move.range&&(front>=Math.cos(move.arc/2)*d||d<1.1)&&Math.abs((e.y??p.y)-p.y)<2){
   if(hurt(e,move.power+stat(p,'power')))onHit(e)
  }
 }
}

// Advance a projectile by one swept segment, including the last partial step.
export function projectile(origin, { speed, range, power, radius = 0.5, yaw = origin.yaw }) {
  if (![speed, range, power, radius].every(v => Number.isFinite(v) && v > 0) ||
      !Number.isFinite(yaw)) throw RangeError('projectile')
  return { x: origin.x, z: origin.z, dx: Math.sin(yaw), dz: Math.cos(yaw),
    speed, remaining: range, radius, power }
}
export function tickProjectile(shot, dt, targets) {
  const step = Math.min(shot.remaining, shot.speed * dt)
  if (!(step > 0)) return null
  let hit = null, travel = step
  for (const target of targets) {
    if (target.hp <= 0) continue
    const x = target.x - shot.x, z = target.z - shot.z
    const along = x * shot.dx + z * shot.dz
    const square = shot.radius ** 2 - (x * shot.dz - z * shot.dx) ** 2
    if (square < 0) continue
    const edge = Math.sqrt(square)
    if (along + edge < 0 || along - edge > travel) continue
    travel = Math.max(0, along - edge)
    hit = target
  }
  shot.x += shot.dx * travel
  shot.z += shot.dz * travel
  shot.remaining = hit ? 0 : shot.remaining - travel
  if (hit) hurt(hit, shot.power)
  return hit
}
export function areaDamage(origin, targets, { radius, power, effect }) {
  return targets.filter(t => t !== origin &&
    Math.hypot(t.x - origin.x, t.z - origin.z) <= radius && hurt(t, power, effect))
}
export function combo(chain, now, { window, limit, bonus }) {
  chain.count = now >= chain.last && now - chain.last <= window && chain.count < limit
    ? chain.count + 1 : 1
  chain.last = now
  return (chain.count - 1) * bonus
}
export function defend(p, type, { cost, duration, recovery }) {
  if (!['parry','dodge'].includes(type) || p.hp <= 0 || p.cool > 0 ||
      p.hit > 0 || p.stamina < cost) return false
  p.stamina -= cost
  p.cool = duration + recovery
  p[type] = duration
  return true
}
