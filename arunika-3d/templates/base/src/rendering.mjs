import * as T from '../vendor/three.mjs'
import {loader,actor} from '../game/systems/actor.mjs'
import {animator} from '../engine/animation/index.mjs'
import {stream} from '../systems/world-streaming/index.mjs'
import {environment,instances} from '../engine/rendering/index.mjs'
import {tiles,seed,house} from '../pipelines/terrain/index.mjs'
import {quality} from '../platforms/web/runtime.mjs'
const V=T.Vector3
const shape=(parent,geometry,color,x,y,z,light=false)=>{
 const Mat=light?T.MeshBasicMaterial:T.MeshLambertMaterial
 const m=new T.Mesh(geometry,new Mat(light?{color}:{color,flatShading:true}))
 m.position.set(x,y,z);m.castShadow=!light;m.receiveShadow=!light;parent.add(m);return m
}
export async function display(canvas,g,cfg,settings,progress,emit){
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.07,180)
 const profile=quality(r,settings.profile==='auto'?(window.BUILD?.profile||'auto'):settings.profile)
 const low=profile.mode==='low',climate=environment(scene),sun=climate.sun
 sun.castShadow=profile.shadow;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.2,far:100})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.04
 const terrain=tiles(g.height,cfg,low)
 const land=stream({size:24,radius:Math.min(profile.radius,cfg.radius),budget:profile.mb*1048576*.36,
  load:terrain.load,attach:m=>scene.add(m.node),detach:m=>scene.remove(m.node),dispose:m=>m.free()})
 const p=g.state.player;land.center(p.x,p.z)
 const resize=()=>{profile.resize();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);resize()
 const waterGeo=new T.PlaneGeometry(180,180,low?32:72,low?32:72).rotateX(-Math.PI/2)
 const water=new T.Mesh(waterGeo,new T.MeshPhongMaterial({color:0x298ea7,specular:0xa7ffff,shininess:40}))
 scene.add(water)
 const rand=seed(cfg.seed)
 const rings=[]
 for(let n=0;n<32;n++){
  const a=n*2.4,s=rand()*24+17
  rings.push({position:[75*Math.sin(a),-9,75*Math.cos(a)],scale:[15,s,16],color:n%2?0x587999:0x8e94af})
 }
 const peaks=instances(new T.ConeGeometry(1,1,6),new T.MeshLambertMaterial({flatShading:true}),rings);scene.add(peaks)
 const cloud=[]
 for(let n=0;n<40;n++){
  const a=n*2.4
  cloud.push({position:[52*Math.sin(a),11+rand()*12,52*Math.cos(a)],scale:[6+rand()*6,1.1,3.6]})
 }
 const clouds=instances(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xfff2ca}),cloud)
 scene.add(clouds)
 const marker=({x,y,z},size=1)=>{
  const root=new T.Group();root.position.set(x,y,z);root.scale.setScalar(size);scene.add(root)
  shape(root,new T.CylinderGeometry(.65,.94,.38,8),0x475569,0,.13,0)
  shape(root,new T.CylinderGeometry(.55,.56,.18,8),0xffce59,0,.4,0,true)
  const glow=shape(root,new T.RingGeometry(1.03,1.09,24),0xffefae,0,.17,0,true)
  glow.rotation.x=-Math.PI/2
  const star=shape(root,new T.OctahedronGeometry(.46),0xfff399,0,1.31,0,true);star.scale.y=1.44
  const ring=shape(root,new T.TorusGeometry(.78,.039,6,32),0xffbb33,0,1.35,0,true)
  const beam=shape(root,new T.CylinderGeometry(.14,.29,6,8),0xffeb89,0,3.3,0,true)
  beam.material.transparent=true;beam.material.opacity=.27;beam.material.depthWrite=false
  return {root,star,ring}
 }
 const markers=g.targets.map(t=>marker(t))
 const beacon=marker(g.home,1.4)
 const h=g.home,tower=new T.Group()
 tower.position.set(h.x,h.y,h.z-3.2);scene.add(tower)
 shape(tower,new T.CylinderGeometry(1.37,1.97,6.7,9),0xfff0c4,0,3.2,0)
 for(const y of [1.7,4.6,6.6])shape(tower,new T.CylinderGeometry(2.02-y*.08,2.06-y*.08,.58,9),0xdf4938,0,y,0)
 shape(tower,new T.CylinderGeometry(1.06,1.06,1.53,9),0xffda65,0,7.47,0,true)
 shape(tower,new T.ConeGeometry(1.83,1.97,9),0x334663,0,9.13,0)
 for(const sign of [-1,1]){
  const cabin=house(sign===1?1:2)
  const x=h.x+sign*7,z=h.z-5
  cabin.position.set(x,g.height(x,z)-.25,z);cabin.rotation.y=-sign*.46;scene.add(cabin)
 }
 for(const [x,z,y] of cfg.platforms){
  shape(scene,new T.BoxGeometry(3.3,y+2,3.3),0x486978,x,(y-2)/2,z)
  shape(scene,new T.BoxGeometry(3.34,.15,3.34),0xffd568,x,y-.075,z)
 }
 const foes=g.state.npcs.map(()=>{
  const node=new T.Group();scene.add(node)
  shape(node,new T.DodecahedronGeometry(.71),0x57325a,0,.92,0)
  for(const s of [-1,1]){
   shape(node,new T.ConeGeometry(.19,.66,5),0xed5c40,s*.36,1.59,0).rotation.z=-s*.54
   shape(node,new T.BoxGeometry(.32,.13,.2),0xff694d,s*.19,1.03,.57,true).rotation.z=s*.28
   shape(node,new T.IcosahedronGeometry(.24),0x7d4762,s*.73,.71,.06)
  }
  return node
 })
 const shade=new T.MeshBasicMaterial({color:0x28514e,opacity:.27,transparent:true,depthWrite:false})
 for(const o of [...foes,...markers.map(m=>m.root),tower]){
  const blob=new T.Mesh(new T.CircleGeometry(o===tower?2.55:.96,12),shade)
  blob.rotation.x=-Math.PI/2;blob.position.set(0,.055,0);o.add(blob)
 }
 const rainGeo=new T.BufferGeometry(),drops=new Float32Array(3*(low?220:760))
 for(let i=0;i<drops.length;i+=3)drops.set([rand()*30-15,rand()*14,rand()*30-15],i)
 rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.Points(rainGeo,new T.PointsMaterial({color:0xd6edff,size:.06,transparent:true}));scene.add(rain)
 progress(35)
 const glb=await loader.loadAsync(window.ASSETS?.knight||'assets/rigs/Knight.glb')
 const hero=actor(glb,{scale:.84}),animation=animator(hero,{emit})
 scene.add(hero.root)
 const spark=instances(new T.OctahedronGeometry(.043),new T.MeshBasicMaterial({color:0xfff6b5}),Array.from({length:100},()=>({position:[rand()*32-16,rand()*4,rand()*32-16]})))
 scene.add(spark)
 const shadow=new T.Mesh(new T.CircleGeometry(.57,24),new T.MeshBasicMaterial({color:0x192839,transparent:true,opacity:.31,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;scene.add(shadow)
 progress(90)
 const focus=new V(),goal=new V()
 let smoothY=p.y
 function frame(dt,yaw){
  profile.sample(dt);land.center(p.x,p.z)
  const t=g.state.time,wet=climate.update(p,g.state.hour,cfg.weather,dt)
  spark.position.set(p.x,.14*Math.sin(t),p.z);spark.rotation.y=t*.036
  rain.visible=wet>.03;rain.material.opacity=wet;rain.position.set(p.x,0,p.z)
  if(rain.visible){for(let i=1;i<drops.length;i+=3)drops[i]=(drops[i]-dt*12+14)%14;rainGeo.attributes.position.needsUpdate=true}
  water.position.set(p.x,-.56,p.z);peaks.position.set(p.x,0,p.z);clouds.position.copy(peaks.position)
  const a=waterGeo.attributes.position
  for(let i=0;i<a.count;i++)a.setY(i,.07*Math.sin((a.getX(i)+p.x)*.83+t*2)+.045*Math.cos((a.getZ(i)+p.z)*1.7-t))
  a.needsUpdate=true;if(!low)waterGeo.computeVertexNormals()
  animation.step(p,dt)
  for(const name of ['1H_Sword','1H_Sword_Offhand','2H_Sword','Rectangle_Shield','Round_Shield','Spike_Shield','Badge_Shield']){
   const item=hero.skin.getObjectByName(name)
   if(item)item.visible=name==='1H_Sword'?!!p.bag.slots.hand:name==='Round_Shield'&&!!p.bag.slots.body
  }
  shadow.position.set(p.x,Math.max(g.height(p.x,p.z),p.grounded?p.y:-10)+.076,p.z)
  for(let i=0;i<foes.length;i++){
   const e=g.state.npcs[i],o=foes[i];o.visible=e.hp>0
   o.position.set(e.x,g.height(e.x,e.z)+.12*Math.sin(t*3+i),e.z);o.rotation.y=e.yaw
   o.scale.setScalar(e.hit>0?1.17:1)
  }
  const alive=g.active()
  markers.forEach((m,i)=>m.root.visible=alive.includes(g.targets[i]))
  beacon.root.visible=alive.includes(g.home)
  for(const m of [...markers,beacon]){
   m.star.rotation.y=t*1.4;m.star.position.y=1.35+.14*Math.sin(t*3);m.ring.rotation.y=t*.85
  }
  smoothY=T.MathUtils.damp(smoothY,p.y,7,dt)
  const arm=camera.aspect<1?12.1:10.5
  camera.position.set(p.x+Math.sin(yaw)*arm,smoothY+6.2,p.z+Math.cos(yaw)*arm)
  focus.set(p.x-Math.sin(yaw)*2.7,smoothY+2.55,p.z-Math.cos(yaw)*2.7)
  camera.lookAt(focus)
  r.render(scene,camera)
  const target=g.next()
  goal.set(target.x,target.y+2.95,target.z).project(camera)
  return goal
 }
 return {frame,profile,dispose(){
  removeEventListener('resize',resize);hero.dispose();land.dispose();terrain.dispose()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();if(o.isInstancedMesh)o.dispose()})
  r.dispose()
 }}
}
