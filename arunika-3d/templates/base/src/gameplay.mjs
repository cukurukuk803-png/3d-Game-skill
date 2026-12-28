import {physics} from './physics.mjs'
import {character,grant,interactions} from '../systems/character/index.mjs'
import {exchange} from '../systems/inventory/index.mjs'
import {tickCombat,strike,hurt} from '../systems/combat/index.mjs'
import {quest,ready,claim,complete} from '../systems/quests/index.mjs'
import {npc,think,distance} from '../systems/npc-ai/index.mjs'
import {slot,migrations,validate} from '../systems/save/index.mjs'
import {sea} from '../engine/rendering/index.mjs'
export function game(cfg,storage,emit=()=>{}){
 const {height,body}=physics(cfg),water=sea(-.56,height),p=body.p
 Object.assign(p,character(cfg.hp))
 const targets=cfg.beacons.map(([x,z],i)=>({x,z,y:cfg.platforms[i]?.[2]??height(x,z),id:'b'+i}))
 const [x,z]=cfg.home,home={x,z,y:height(x,z),id:'home',range:3.3}
 const state={preset:cfg.preset,player:p,hour:cfg.hour,time:0,rep:{},quest:quest('light',targets.map(t=>t.id)),npcs:cfg.enemies.map(([x,z],i)=>npc(i,x,z))}
 const disk=slot(storage,cfg.projectId+'/'+cfg.preset,{migrations,check:s=>validate(s,cfg)})
 const active=()=>ready(state.quest)?[home]:targets.filter(t=>!state.quest.done.includes(t.id))
 const near=()=>interactions(active(),p,2.5)
 const next=()=>active().sort((a,b)=>distance(a,p)-distance(b,p))[0]
 function choose(branch){
  if(!near()||near().id!=='home'||p.hp<=0)return false
  if(!claim(state.quest,branch,p,state.rep))return false
  emit('result',branch);return true
 }
 function load(){
  const s=disk.load()
  if(!s||s.player.hp<=0||s.quest.branch)return false
  Object.assign(p,s.player);Object.assign(state,s,{player:p});return true
 }
 function step(dt,input){
  if(p.hp<=0||state.quest.branch)return
  state.time+=dt;state.hour=(state.hour+dt*.05)%24
  const wet=water.submerged(p,state.time)>.09
  body.step(dt,{...input,x:(input.x||0)*(wet?.6:1),z:(input.z||0)*(wet?.6:1)})
  if(input.attack){
   const closest=state.npcs.filter(n=>n.hp>0&&distance(n,p)<3.4).sort((a,b)=>distance(a,p)-distance(b,p))[0]
   if(strike(p)&&closest)p.yaw=Math.atan2(closest.x-p.x,closest.z-p.z)
  }
  tickCombat(p,dt,state.npcs)
  for(const a of state.npcs){
   if(a.hp<=0){
    if(!a.rewarded){a.rewarded=true;grant(p,40);emit('defeat')}
    continue
   }
   if(distance(a,p)>48)continue
   a.y=height(a.x,a.z)
   think(a,p,dt,{hour:state.hour,noise:input.sprint?8:p.cool>0?12:1,neighbors:state.npcs,offset:a.id})
   if(a.state==='attack'&&a.cool===0&&Math.abs(a.y-p.y)<1.5){a.cool=1.5;if(hurt(p,9))emit('ouch')}
  }
  if(p.hp<=0){emit('result','lost');return}
  if(input.use){
   const t=near()
   if(!t)return
   if(t.id==='home'){emit('dialogue');return}
   if(complete(state.quest,t.id)){exchange(p.bag,{ember:1});grant(p,30);emit('light')}
  }
 }
 return {step,state,targets,active,near,next,home,height,choose,load,save:()=>disk.write(state),clear:disk.clear}
}
