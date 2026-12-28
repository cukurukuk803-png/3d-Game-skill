import {stat} from '../character/index.mjs'
export const melee={cost:16,delay:.19,recover:.42,range:3.4,arc:2.6,power:19}
export function strike(p,move=melee){
 if(p.hp<=0||p.cool>0||p.stamina<move.cost||p.hit>0)return false
 p.stamina-=move.cost;p.cool=move.delay+move.recover;p.swing=move.delay
 return true
}
export function hurt(p,amount,effect){
 if(p.hp<=0||p.hit>0||!Number.isFinite(amount)||amount<=0)return false
 p.hp=Math.max(0,p.hp-Math.max(1,amount-(p.bag?stat(p,'defense'):0)))
 p.hit=.28
 if(effect&&p.effects)p.effects.push({...effect})
 return true
}
export function tickCombat(p,dt,targets=[],move=melee,onHit=()=>{}){
 if(p.hp<=0)return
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
