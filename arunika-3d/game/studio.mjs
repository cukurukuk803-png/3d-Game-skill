import * as T from '../vendor/three.mjs'
import {OrbitControls} from '../vendor/OrbitControls.mjs'
import {lighting,looks} from './systems/light.mjs'
import {loader} from './systems/actor.mjs'
const $=id=>document.getElementById(id)
async function studio(){
 const scene=new T.Scene(),canvas=document.querySelector('canvas'),cam=new T.PerspectiveCamera(36,1,.01,130)
 const r=new T.WebGLRenderer({canvas,antialias:true}),controls=new OrbitControls(cam,canvas)
 cam.position.set(2.8,1.96,3.65);controls.target.set(0,.89,0);controls.minDistance=1;controls.maxDistance=12;controls.maxPolarAngle=Math.PI*.494;controls.update()
 const light=lighting(scene,r,'senja',1024)
 Object.assign(light.sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3});light.sun.shadow.camera.updateProjectionMatrix()
 const floor=new T.Mesh(new T.CircleGeometry(30,64),new T.MeshStandardMaterial({color:0x575955,roughness:.74}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const assets=(await (await fetch('../catalog/assets.json')).json()).filter(a=>a.path.startsWith('assets/scans/'))
 assets.forEach(a=>$('object').add(new Option(a.name,a.path)))
 $('object').value='assets/scans/vintage_oil_lamp.glb'
 function draw(){r.render(scene,cam)}
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  r.setPixelRatio(Math.min(1.3,devicePixelRatio));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()
 }
 controls.addEventListener('change',draw);window.addEventListener('resize',resize)
 function settings(){
  return {file:$('object').value,hdri:$('env').value,look:$('look').value,exposure:+$('ev').value,azimuth:+$('yaw').value,environmentIntensity:+$('ibl').value}
 }
 function adjust(){
  const s=settings(),yaw=s.azimuth*Math.PI/180
  light.sun.position.set(12*Math.sin(yaw),9,12*Math.cos(yaw));scene.environmentIntensity=s.environmentIntensity
  r.toneMappingExposure=s.exposure;scene.backgroundRotation.y=scene.environmentRotation.y=yaw
  for(const k of ['ev','yaw','ibl'])$(k+'Out').textContent=$(k).value+(k==='yaw'?'°':'')
  draw()
 }
 for(const k of ['ev','yaw','ibl'])$(k).oninput=adjust
 $('look').onchange=()=>{
  const k=$('look').value;light.grade(k);$('ev').value=looks[k].ev;$('ibl').value=looks[k].ibl;adjust()
 }
 let item,env
 async function environment(){
  $('env').disabled=true
  try{
   const next=await light.sky('../assets/sky/'+settings().hdri+'.hdr',0,.76)
   env?.dispose();env=next;scene.backgroundBlurriness=.33;adjust()
  }finally{$('env').disabled=false}
 }
 async function model(){
  $('object').disabled=true
  try{
   const s=settings(),obj=(await loader.loadAsync('../'+s.file)).scene
   const box=new T.Box3().setFromObject(obj,true),c=box.getCenter(new T.Vector3()),v=box.getSize(new T.Vector3())
   const scale=2.14/Math.max(v.x,v.y,v.z)
   obj.scale.multiplyScalar(scale);obj.position.set(-c.x*scale,-box.min.y*scale,-c.z*scale)
   obj.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
   if(item){scene.remove(item);item.traverse(m=>{m.geometry?.dispose();for(const mat of [m.material].flat().filter(Boolean)){for(const x of Object.values(mat))if(x?.isTexture)x.dispose();mat.dispose()}})}
   scene.add(obj);item=obj;controls.target.y=v.y*scale*.48;controls.update()
   $('status').textContent='Geser untuk memutar · Gulir untuk zoom · Poly Haven CC0'
   draw()
  }finally{$('object').disabled=false}
 }
 $('object').onchange=model;$('env').onchange=environment
 $('export').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(settings(),null,2)],{type:'application/json'}));a.download='preset.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 resize();await Promise.all([environment(),model()]);adjust()
}
studio().catch(e=>{$('status').textContent=e.message;console.error(e)})
