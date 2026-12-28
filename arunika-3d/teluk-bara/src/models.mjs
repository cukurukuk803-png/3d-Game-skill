import {T,group,shadow,mat,cube,mesh,ball,disk} from './art.mjs'
import {GLTFLoader} from '../lib/GLTFLoader.mjs'
import {clone} from '../lib/SkeletonUtils.mjs'
import {roads,L,S} from './sim.mjs'
import {walker} from './vehicles.mjs'

export async function modelLibrary(){
 const manifest=globalThis.CATALOG||await fetch('assets/models/catalog.json').then(r=>r.json())
 const loader=new GLTFLoader(),lib={}
 await Promise.all(manifest.filter(m=>m.inGame).map(async m=>{
  const name=m.file.slice(0,-4)
  try{
   const data=await loader.loadAsync(globalThis.MODELS?.[name]||'assets/models/'+m.file)
   // Keep the skinned hierarchy intact. Reuse maps but skip PBR prefiltering on phones.
   data.scene.traverse(o=>{
    if(!o.isMesh)return
    const src=o.material
    o.material=new T.MeshLambertMaterial({name:src.name,color:src.color,map:src.map,
     transparent:src.transparent,opacity:src.opacity,alphaTest:src.alphaTest,side:src.side,
     vertexColors:src.vertexColors,emissive:src.emissive||0,emissiveMap:src.emissiveMap||null})
    o.receiveShadow=true
   })
   lib[name]=data
  }catch(err){console.warn('Model tidak termuat',name,err.message.slice(0,100))}
 }))
 const info=document.getElementById('creditList')
 for(const m of manifest.filter(m=>m.inGame)){
  const entry=document.createElement('li'),a=document.createElement('a');a.href=m.url;a.textContent=m.title
  a.target='_blank';a.rel='noopener noreferrer';entry.append(a,' — '+m.creator)
  info.appendChild(entry)
 }
 return lib
}
function scaled(lib,name,size,axis='y'){
 const model=lib[name].scene.clone(),wrap=group(),scale=group(wrap)
 const b=new T.Box3().setFromObject(model,true),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 scale.scale.setScalar(size/s[axis])
 model.position.sub(new T.Vector3(c.x,b.min.y,c.z))
 scale.add(model)
 return wrap
}
export function decorate(scene,lib,low){
 const list=[],half=Math.PI/2,protos=new Map()
 function at(name,x,y,z,angle,h,axis='y',distance=88){
  if(!lib[name])return
  const k=name+h
  if(!protos.has(k))protos.set(k,scaled(lib,name,h,axis))
  const o=protos.get(k).clone()
  o.position.set(x,y,z);o.rotation.y=angle
  if(!low&&distance<=100)o.traverse(m=>{if(m.isMesh)m.castShadow=true})
  scene.add(o);list.push({o,x,y,z,angle,distance,boat:y<-.6})
 }
 for(const z of [-S-28,35,2*S+10]){
  at('halte',L+14,.043,z,0,3)
  at('tong',L+14,.045,z-5.4,.6,1)
 }
 for(const z of roads){
  at('lampu',L-11,.034,z-11,0,5.65)
  at('lampu',L+11,.034,z+11,Math.PI,5.65)
  if(z===L)continue
  at('bangku',L+14,.03,z+24,-half,.46)
  at('bangku',L+14,.03,z+49,-half,.46)
  at('kelapa',L+20,-.12,z+8,z,7.1,'y',143)
  at('kelapa',L+23,-.12,z+63,z/2,6.2,'y',143)
  at('payung',L+23,-.11,z+38,half,2.65)
 }
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
  const x=i*S+11.8,z=j*S+11.7
  if((i+j)%2===0)at('lampu',x,.02,z,half,5.65)
  else at('bangku',x+11,.02,z,0,.44)
  if((i-j)%3===0)at('tong',x+20,.03,z,1.3,1.02)
 }
 for(const [x,z,angle] of [[308,94,1.13],[332,-10,-1.02],[302,-154,.68],[68,-281,-.97],[-204,-298,.7]]){
  at('layar',x,-2.65,z,angle,18.5,'y',245)
 }
 at('sampan',298,-1.82,149,.33,13,'x',175)
 at('sampan',299,-1.7,-83,-.62,11,'x',174)
 at('speedboat',-65,-1.59,-262,-.6,11,'x',175)
 at('speedboat',290,-1.58,95,.4,9,'x',165)
 return (p,t)=>{
  for(const {o,x,y,z,angle,distance,boat} of list){
   o.visible=(p.x-x)**2+(p.z-z)**2<distance**2
   if(boat&&o.visible){o.position.y=y+.14*Math.cos(t*1.2+x);o.rotation.z=.034*Math.sin(t+z);o.rotation.y=angle+.03*Math.cos(t*.53)}
  }
 }
}
export function trafficCar(scene,lib){
 const root=scaled(lib,'sport',4.35,'z')
 scene.add(root);shadow(root)
 return {root,update(p){root.position.set(p.x,.03,p.z);root.rotation.y=Math.PI-p.yaw}}
}
export function citizen(scene,lib,shirt,hero,index=0){
 const data=lib[hero||index%2===0?'kurir':'warga']
 if(!data)return walker(scene,shirt,hero)
 const root=group(scene),actor=clone(data.scene),mixer=new T.AnimationMixer(actor)
 root.add(actor);actor.rotation.y=Math.PI;actor.position.y=.017
 const actions={}
 for(const anim of data.animations){
  const k=anim.name.split('|').at(-1).toLowerCase()
  if(['walk','idle','run'].includes(k))actions[k]=mixer.clipAction(anim)
 }
 actor.traverse(m=>{
  if(!m.isMesh)return
  m.frustumCulled=false;m.castShadow=hero
  if(m.material.name==='blouse'||m.material.name==='ManMaterial'){
   m.material=m.material.clone()
   if(m.material.name==='blouse')m.material.color.setHex(shirt)
   else{
    // Tint the light shirt while retaining the texture on the skin and trousers.
    const tint=new T.Color(shirt)
    m.material.onBeforeCompile=s=>{
     s.uniforms.dye={value:tint}
     s.fragmentShader='uniform vec3 dye;\n'+s.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb, dye, smoothstep(.35,.75,min(diffuseColor.b,diffuseColor.g)));')
    }
   }
  }
 })
 shadow(root,1.4,1.18)
 let hat,head,spine,backpack
 if(hero){
  hat=group(root)
  head=actor.getObjectByName('head_024')
  spine=actor.getObjectByName('UpperChest_04')
  mesh(ball,mat(0x18253b),hat,0,.011,0,.117,.091,.126)
  mesh(disk,mat(0xed5233),hat,0,-.012,-.054,.124,.026,.145)
  mesh(cube,mat(0xffd877),hat,0,.015,.117,.087,.032,.012)
  backpack=group(root,0,1.27,.173)
  mesh(cube,mat(0x212339),backpack,0,0,0,.342,.435,.17)
  mesh(cube,mat(0x32dedb,true),backpack,0,.04,.092,.268,.054,.018)
  mesh(cube,mat(0x141625),backpack,0,-.103,.097,.27,.125,.039)

 }
 let last=0,playing
 return {root,update(p,t){
  root.position.set(p.x,p.y||.015,p.z);root.rotation.y=-p.yaw
  const dt=Math.max(0,Math.min(t-last,.1));last=t
  const running=p.speed>6&&actions.run
  const desired=p.speed<.18?actions.idle:running||actions.walk
  if(desired&&desired!==playing){
   playing?.fadeOut(.14);desired.reset().fadeIn(.14).play();playing=desired
  }
  if(playing)playing.timeScale=playing===actions.idle?1:running?1.86:hero?2.28:1.4
  mixer.update(dt)
  if(hero){
   if(head){
    head.getWorldPosition(hat.position);root.worldToLocal(hat.position)
    hat.position.y+=.155
   }else hat.position.y=1.68
   if(spine){
    spine.getWorldPosition(backpack.position);root.worldToLocal(backpack.position)
    backpack.position.y-=.062;backpack.position.z+=.171
   }
  }
 }}
}
