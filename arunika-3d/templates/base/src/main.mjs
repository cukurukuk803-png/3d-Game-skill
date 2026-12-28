import {config} from '../data/config.mjs'
import {controls} from '../engine/input/index.mjs'
import {settings} from '../engine/ui/index.mjs'
import {mixer} from '../engine/audio/index.mjs'
import {scenes} from '../engine/scenes/index.mjs'
import {fixedStep} from './physics.mjs'
import {game} from './gameplay.mjs'
import {display} from './rendering.mjs'
import {ui,el} from './ui.mjs'
async function boot(){
 const manager=scenes(),storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)}
 const pref=settings('arunika/settings/'+config.projectId,storage);pref.apply()
 const canvas=el('world'),input=controls(canvas,el('stick'),pref.data)
 let sound,noise
 function enable(){
  if(sound||!window.AudioContext)return
  const ctx=new AudioContext();ctx.resume().catch(()=>{})
  sound=mixer(ctx,6);sound.level('master',pref.data.volume)
  noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.1),ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(1-i/data.length)**3
 }
 window.addEventListener('pointerdown',enable,{once:true})
 window.addEventListener('keydown',enable,{once:true})
 function event(k){
  if(['foot','swing','light','ouch','defeat'].includes(k))sound?.play(noise,'effects',{blocked:k==='foot',volume:k==='foot'?.3:.7})
  if(['dialogue','result'].includes(k))view.show(k)
  else if(['defeat','ouch'].includes(k))view.notice(k)
 }
 const g=game(config,storage,event)
 function command(k){
  if(k==='restart'){g.clear();location.reload();return}
  if(k==='settings'){sound?.level('master',pref.data.volume);return}
  if(k==='harbor'||k==='forest'){g.choose(k);return}
  if(k==='save'){view.notice(g.save()?'ok':'fail');return}
  if(k==='load'){if(!g.load())view.notice('fail');else{view.show('play');view.notice('saved')}return}
  view.show(k)
 }
 const view=ui(g,config,pref,input,command)
 await manager.switch(async()=>({graphics:await display(canvas,g,config,pref.data,n=>el('loading').value=n,event),step:g.step,dispose(){this.graphics.dispose()}}))
 view.show('play')
 let last=0,yaw=0,pending={}
 const tick=fixedStep(dt=>{
  if(view.mode!=='play')return
  manager.step(dt,pending);pending.jump=pending.use=pending.attack=false
 })
 function loop(now){
  const dt=last?Math.min(.1,(now-last)/1000):.016;last=now
  const a=input.read()
  if(a.pause&&['pause','bag','play'].includes(view.mode))command(view.mode==='play'?'pause':'play')
  else if(a.bag&&['play','bag'].includes(view.mode))command(view.mode==='bag'?'play':'bag')
  if(view.mode==='play'){
   if(a.save)command('save')
   yaw+=a.turn
   const c=Math.cos(yaw),s=Math.sin(yaw)
   pending={...pending,...a,x:a.x*c+a.z*s,z:a.z*c-a.x*s}
   tick(dt)
   const pos=manager.active.graphics.frame(dt,yaw)
   view.draw(dt,pos,yaw)
  }else pending={}
  requestAnimationFrame(loop)
 }
 window.addEventListener('blur',()=>{if(view.mode==='play')view.show('pause')})
 requestAnimationFrame(loop)
}
boot().catch(e=>{console.error(e);el('loadingText').textContent='Pemuatan gagal. Periksa WebGL 2 dan berkas aset. '+e.message.slice(0,100)})
