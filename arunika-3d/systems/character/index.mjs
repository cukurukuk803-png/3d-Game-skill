import {bag,bonus} from '../inventory/index.mjs'
export function character(maxHp=100){
 return {hp:maxHp,maxHp,stamina:100,level:1,xp:0,points:0,skills:[],bag:bag(),effects:[],cool:0,hit:0,swing:0}
}
export const tree={focus:{power:5},guard:{defense:3},flare:{power:9,need:'focus'}}
export function learn(p,id){
 const node=tree[id]
 if(!node||!Object.hasOwn(tree,id)||p.points<1||p.skills.includes(id)||(node.need&&!p.skills.includes(node.need)))return false
 p.points--;p.skills.push(id)
 return true
}
export function grant(p,xp){
 if(!Number.isSafeInteger(xp)||xp<0||xp>1e6)return false
 p.xp+=xp
 while(p.xp>=p.level*60){
  p.xp-=p.level*60;p.level++;p.points++;p.maxHp+=5;p.hp=Math.min(p.maxHp,p.hp+10)
 }
 return true
}
export function stat(p,key){
 return bonus(p.bag,key)+p.skills.reduce((n,id)=>n+(tree[id][key]||0),0)
}
export function interactions(entries,p,range=2.5){
 return entries.filter(a=>!a.disabled&&(!a.when||a.when(p)))
  .map(a=>({...a,distance:Math.hypot(a.x-p.x,a.z-p.z,(a.y??p.y)-p.y)}))
  .filter(a=>a.distance<=(a.range??range)).sort((a,b)=>a.distance-b.distance)[0]
}
