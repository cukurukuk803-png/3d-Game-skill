import * as T from '../lib/three.mjs'
import {GLTFLoader} from '../lib/GLTFLoader.mjs'
const $=id=>document.getElementById(id)
const catalog=window.CATALOG||await fetch('assets/models/catalog.json').then(r=>r.json())
const stage=$('stage'),r=new T.WebGLRenderer({canvas:stage,alpha:true,antialias:true})
const cam=new T.PerspectiveCamera(38,1,.01,200),scene=new T.Scene()
const mount=new T.Group(),light=new T.DirectionalLight(0xffecda,2.54),rim=new T.DirectionalLight(0x9df8ff,2.2)
light.position.set(5,5,4);rim.position.set(-3,2,-4)
scene.add(mount,light,rim,new T.HemisphereLight(0xfff2ed,0xba99ac,1.8))
const loader=new GLTFLoader()
let mixer,clips=[],chosen=0,version=0,auto=true,yaw=.29,pitch=.15,zoom=1,prev=0,drag
function reset(){yaw=.29;pitch=.15;zoom=1}
function fit(){
 const w=Math.max(stage.clientWidth,1),h=Math.max(stage.clientHeight,1)
 r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
}
new ResizeObserver(fit).observe(stage);fit()
function release(){
 mixer?.stopAllAction();mixer=null
 mount.traverse(m=>{
  if(!m.isMesh)return
  m.geometry.dispose()
  for(const v of Object.values(m.material))if(v?.isTexture)v.dispose()
  m.material.dispose();m.skeleton?.dispose()
 })
 mount.clear()
}
function play(){
 if(!mixer)return
 mixer.stopAllAction()
 const a=clips[+$('clip').value]
 if(a)mixer.clipAction(a).reset().play()
}
$('clip').onchange=play
async function show(i){
 const current=++version,m=catalog[i],path=window.MODELS?.[m.file.slice(0,-4)]||'assets/models/'+m.file
 chosen=i;reset();release();$('mobile').value=i
 $('stage').dataset.ready='no'
 document.querySelectorAll('#list button').forEach(b=>b.classList.toggle('active',+b.dataset.id===i))
 $('category').textContent=(m.inGame?'DI DALAM GAME':'CADANGAN')+'   /   '+(i+1)+' DARI '+catalog.length
 $('name').textContent=m.title;$('creator').href=m.url;$('creator').textContent=m.creator
 $('save').href=path;$('save').download=m.file
 $('stats').textContent=m.triangles.toLocaleString('id-ID')+' segitiga  ·  '+Math.round(m.size/1024)+' KB  ·  '+m.clips.length+' animasi'
 $('change').textContent=m.changes;$('clip').hidden=true
 try{
  const data=await loader.loadAsync(path)
  if(version!==current)return
  const o=data.scene;clips=data.animations
  $('clip').replaceChildren(...clips.map((a,j)=>new Option(a.name,j)))
  $('clip').hidden=!clips.length
  if(clips.length){
   mixer=new T.AnimationMixer(o)
   $('clip').value=Math.max(0,clips.findIndex(a=>/walk/i.test(a.name)))
   play();mixer.update(.16)
  }
  const box=new T.Box3().setFromObject(o,true),size=box.getSize(new T.Vector3())
  o.position.sub(box.getCenter(new T.Vector3()))
  mount.scale.setScalar(2.55/Math.max(size.x,size.y,size.z))
  mount.add(o);$('stage').dataset.ready=m.file
 }catch(e){$('change').textContent='Gagal memuat '+m.file;console.error(e)}
}
function list(){
 const query=$('query').value.toLowerCase()
 $('list').replaceChildren()
 catalog.forEach((m,i)=>{
  if(![m.title,m.creator,m.file,m.skins?'rig karakter':'',...m.clips].join(' ').toLowerCase().includes(query))return
  const b=document.createElement('button'),count=document.createElement('small')
  count.textContent=('0'+(i+1)).slice(-2)
  b.dataset.id=i;b.classList.toggle('active',chosen===i);b.append(count,m.title);b.onclick=()=>show(i);$('list').appendChild(b)
 })
 if(!$('list').childElementCount)$('list').textContent='Model tidak ditemukan.'
}
$('mobile').replaceChildren(...catalog.map((m,i)=>new Option((i+1)+' · '+m.title,i)))
$('mobile').onchange=()=>show(+$('mobile').value)
$('query').oninput=list
function spin(v){auto=v;$('rotate').textContent=v?'Jeda rotasi':'Putar model'}
$('rotate').onclick=()=>spin(!auto)
$('reset').onclick=reset
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];spin(false)}
stage.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.009;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.008,-1.48,1.48);drag=[e.clientX,e.clientY]}}
stage.onlostpointercapture=()=>drag=null
stage.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.0009,.34,2.6)}
list();show(0)
r.setAnimationLoop(now=>{
 const dt=Math.min(.1,(now-prev)/1000);prev=now
 if(auto)yaw+=dt*.31
 mixer?.update(dt)
 mount.rotation.y=yaw
 const arm=5.2*zoom/Math.min(cam.aspect,1)
 cam.position.set(0,arm*Math.sin(pitch),arm*Math.cos(pitch));cam.lookAt(0,0,0)
 r.render(scene,cam)
})
