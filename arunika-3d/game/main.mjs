import * as T from '../vendor/three.mjs'
import {motor,fixedStep} from '../engine/physics/motion.mjs'
import {lighting,pbr} from './systems/light.mjs'
import {actor,loader,locomotion} from '../engine/animation/actor.mjs'
import {chase,sequence} from '../engine/audio/director.mjs'
import {valley} from './systems/valley.mjs'
import {voice,ambience} from '../engine/audio/voice.mjs'
import {glowTexture} from './systems/effects.mjs'
import {barks} from '../systems/dialogue/index.mjs'
const $=id=>document.getElementById(id),url=key=>globalThis.FILES?.[key]||'../assets/'+key
async function boot(){
 let low=innerWidth<800||location.search.includes('low')||navigator.hardwareConcurrency<=4
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.045,260)
 const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:!low,powerPreference:'high-performance'})
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
 low=low||cpu
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.5,Math.sqrt((cpu?495000:low?640000:1850000)/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
 }
 resize();addEventListener('resize',resize)
 const sun=lighting(scene,renderer,'senja',cpu?0:low?1024:2048)
 const [model,ground,rock]=await Promise.all([loader.loadAsync(url('rigs/Fox.glb')),pbr(url,'dry_ground_rocks',29),pbr(url,'rock_face_03',1),sun.sky(url('sky/qwantani_sunset.hdr'),2.65,.85)])
 if(cpu){ground.map.anisotropy=1;rock.map.anisotropy=1;ground.normalMap=rock.normalMap=null;scene.environment=null}
 const world=valley(scene,ground,rock,low),fox=actor(model,{scale:.014})
 scene.add(fox.root)
 const shadow=new T.Mesh(new T.PlaneGeometry(2.2,4.3),new T.MeshBasicMaterial({map:glowTexture(),transparent:true,depthWrite:false,color:0x150c04,opacity:.9,polygonOffset:true,polygonOffsetFactor:-3}))
 shadow.rotation.x=-Math.PI/2;scene.add(shadow)
 const spawn=()=>motor(world.height,{x:0,z:9,speed:3.15,g:10.2,jump:.94,bounds:16,blocks:world.blocks})
 let ctrl=spawn(),mode='menu',yaw=0,time=0,count=0,film,drag=null,sound=false
 const speech=voice($('subtitle')),wind=ambience(url('audio/meadow.mp3'),.64)
 const joke=barks([{id:'rock',event:'lost',text:'Kata peta, lurus. Kata batu, coba lagi.'}])
 const track=chase(camera,world.height,{distance:3.45,lift:1.55,look:.72,lag:9}),keys=new Set()
 const say=text=>speech.say(text,{tts:sound})
 function ui(){
  $('menu').hidden=!['menu','won','pause'].includes(mode)
  for(const key of ['help','badge','touch','pause'])$(key).hidden=mode!=='play'
  $('skip').hidden=mode!=='film'
  $('start').textContent=mode==='pause'?'Lanjutkan':mode==='won'?'Main lagi':'Mulai'
 }
 function score(){
  world.open(count===3)
  $('badge').firstElementChild.textContent='◆ '.repeat(count)+'◇ '.repeat(3-count)
  $('badge').lastElementChild.textContent=count===3?'Masuki gerbang':'Serpih cahaya'
 }
 function title(){
  camera.position.set(-2.5,1.33,11.25);camera.lookAt(-.43,.76,7.1)
  fox.root.rotation.y=-1.42;fox.play('Survey')
 }
 function begin(){
  if(mode==='pause'){mode='play';ui();return}
  if(!['won','menu'].includes(mode))return
  ctrl=spawn();yaw=0;count=0;score();keys.clear();speech.stop()
  world.lights.forEach(l=>l.group.visible=true)
  mode='film';ui()
  film=sequence(camera,[{t:0,pos:[-2.5,1.33,11.25],look:[-.43,.76,7.1]},{t:2,pos:[-1.2,2.8,11.6],look:[0,.92,1],cue:'Ikuti cahaya di jalan setapak.'},{t:3.7,pos:[0,ctrl.p.y+1.55,12.45],look:[0,ctrl.p.y+.72,7.8]}],{cue:say,done:()=>{mode='play';ui();track(ctrl.p,yaw,0,true)}})
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)film.skip()
 }
 function win(){
  mode='film';ui();keys.clear()
  film=sequence(camera,[{t:0,pos:camera.position.toArray(),look:[0,2,-12],cue:'Tiga cahaya. Satu jalan pulang.'},{t:3,pos:[3,2,-7.5],look:[0,2,-12],fov:50}],{cue:say,done:()=>{mode='won';$('story').textContent='Gerbang terbuka. Ketiga cahaya kembali ke lembah.';speech.stop();ui()}})
 }
 function pause(){
  if(mode==='play'){mode='pause';keys.clear();speech.stop();$('story').textContent='Petualangan dijeda.';ui()}
  else if(mode==='pause')begin()
 }
 $('start').onclick=begin;$('pause').onclick=pause;$('skip').onclick=()=>{speech.stop();film.skip()}
 $('mute').onclick=async()=>{sound=await wind.enable(!sound);$('mute').textContent=sound?'Suara aktif':'Suara mati';if(!sound)speech.stop()}
 const press=code=>{if(mode!=='play')return;keys.add(code);if(code==='Space')ctrl.leap()}
 addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='Escape'){if(mode==='film')$('skip').click();else pause();return}
  if(e.code==='Enter'&&mode==='menu'){e.preventDefault();begin();return}
  if(mode==='play'&&e.code==='Space')e.preventDefault()
  press(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();drag=null;if(mode==='play')pause()})
 for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 $('view').onpointerdown=e=>{if(mode==='play'){drag=e.clientX;e.target.setPointerCapture(e.pointerId)}}
 $('view').onpointermove=e=>{if(drag!==null){yaw-=(e.clientX-drag)*.006;drag=e.clientX}}
 $('view').onlostpointercapture=()=>drag=null
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 const step=fixedStep(dt=>{
  if(mode!=='play')return
  const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  const s=Math.sin(yaw),c=Math.cos(yaw)
  const p=ctrl.step(dt,{x:x*c+z*s,z:z*c-x*s,sprint:held('ShiftLeft','ShiftRight')})
  if(Math.abs(p.x)>10){const b=joke('lost',time);if(b)say(b)}
  for(const l of world.lights)if(l.group.visible&&Math.hypot(l.x-p.x,l.z-p.z)<1.75){
   l.group.visible=false;count++;score()
   say(['Satu. Masih ada dua lagi.','Tinggal satu.','Gerbangnya menyala. Masuk ke lingkaran batu.'][count-1])
  }
  if(count===3&&Math.hypot(p.x,p.z+12)<2.35)win()
 })
 let last=performance.now()
 function render(now){
  const dt=Math.min((now-last)*.001,.1);last=now
  if(mode!=='pause'){
   time+=dt;world.update(time,dt)
   if(mode==='play'){step(dt);track(ctrl.p,yaw,dt)}
   if(mode==='film')film.advance(dt)
   locomotion(fox,ctrl.p,true);if(mode==='menu')title()
   if(mode==='won')fox.play('Survey')
   const p=ctrl.p,h=world.height(p.x,p.z)
   shadow.position.set(p.x,h+.068,p.z)
   shadow.material.opacity=.93/(1+Math.max(0,p.y-h)*3)
   shadow.rotation.set(-Math.PI/2,0,fox.root.rotation.y)
   fox.update(dt)
  }
  renderer.render(scene,camera)
 }
 ui();render(last);$('start').disabled=false;renderer.setAnimationLoop(render)
}
boot().catch(e=>{console.error(e);$('story').textContent='Gagal memuat. Gunakan browser WebGL 2 dan buka MAIN.html atau jalankan scripts/kit.py serve. '+e.message})
