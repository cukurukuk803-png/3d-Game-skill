import * as T from '../../vendor/three.mjs'
import {createNoise2D} from '../../vendor/simplex-noise.mjs'
import {glowTexture,particles} from './effects.mjs'
export function seed(n=31){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
export function valley(scene,ground,rock,low=false){
 const rng=seed(),noise=createNoise2D(rng),blocks=[]
 const trail=z=>1.7*Math.sin(z*.36)
 const height=(x,z)=>.32*noise(x*.15,z*.15)+.05*noise(x*.6,z*.6)+Math.max(0,Math.abs(x)-4)*.11+Math.max(0,Math.hypot(x,z)-18)*(.24+noise(.03*x,.03*z)*.25)-z*.036
 const plane=new T.PlaneGeometry(110,110,low?124:240,low?124:240);plane.rotateX(-Math.PI/2)
 const pos=plane.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
 plane.computeVertexNormals();const field=new T.Mesh(plane,ground);field.receiveShadow=true;scene.add(field)
 const dummy=new T.Object3D(),col=new T.Color()
 function instance(geometry,material,n,build,shadow=true){
  const a=new T.InstancedMesh(geometry,material,n)
  let count=0
  for(let i=0;i<n;i++){
   dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);col.set(0xffffff)
   if(build(i)===false)continue
   dummy.updateMatrix();a.setMatrixAt(count,dummy.matrix);a.setColorAt(count++,col)
  }
  a.count=count;a.castShadow=shadow;a.receiveShadow=true;scene.add(a);return a
 }
 const geo=new T.DodecahedronGeometry(1,1)
 const v=geo.attributes.position
 for(let i=0;i<v.count;i++){
  const m=1+.17*noise(v.getX(i)*2,v.getZ(i)*3)
  v.setXYZ(i,v.getX(i)*m,v.getY(i)*m,v.getZ(i)*m)
 }
 geo.computeVertexNormals()
 instance(geo,rock,low?160:850,i=>{
  const x=(rng()-.5)*70,z=(rng()-.5)*69
  if(Math.abs(x)<5.8)return false
  const r=(.22+rng()**2*2.6)*Math.min(1,(Math.abs(x)-5)*.26)
  dummy.scale.set(r,r*(.55+rng()),r*.88);dummy.rotation.set(rng(),rng()*6,rng()*.5)
  dummy.position.set(x,height(x,z)-.24*r,z);col.setScalar(.38+rng()*.66)
  if(r>.4)blocks.push({x,z,radius:r*.92})
 })
 instance(new T.IcosahedronGeometry(1,0),rock,900,()=>{
  const x=rng()*22-11,z=rng()*33-17,r=rng()*.125
  dummy.scale.set(r,.48*r,.85*r);dummy.position.set(x,height(x,z),z);dummy.rotation.y=rng()*6
  col.setScalar(.4+rng()*.7)
 },false)
 // Latar bukit berlapis. Kaki tiap lapisan terkubur di bawah level.
 for(let j=0;j<3;j++){
  const g=new T.PlaneGeometry(1,1,low?120:360,low?9:18),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)*Math.PI*2,u=p.getY(i)+.5,r=38+j*23+u*27
   const x=Math.sin(a)*r,z=Math.cos(a)*r
   const h=14+10*j+15*noise(Math.cos(a)*6+j,Math.sin(a)*6)+3*noise(x*.3,z*.3)
   p.setXYZ(i,x,-5+u*h+noise(x*.11,z*.11)*2,z)
  }
  g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:[0x5b574c,0x514e59,0x69595a][j],side:T.DoubleSide,flatShading:true}));scene.add(m)
 }
 // Rumput satu draw call. Ujung bergerak, pangkal tetap di tanah.
 const grass=new T.BufferGeometry(),verts=[],colors=[]
 for(let i=0;i<8;i++){
  const a=rng()*6.28,x=rng()*.44-.22,z=rng()*.44-.22,s=Math.sin(a),c=Math.cos(a),w=.023,h=.32+rng()*.51
  verts.push(x-w*c,0,z-w*s,x+w*c,0,z+w*s,x+.23*s,h,z-.23*c)
  colors.push(.24,.2,.11,.42,.35,.19,1.2,1.18,.88)
 }
 grass.setAttribute('position',new T.Float32BufferAttribute(verts,3));grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));grass.computeVertexNormals()
 const clock={value:0},mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1})
 mat.onBeforeCompile=s=>{s.uniforms.clock=clock;s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*position.y*0.29*sin(clock*2.1+instanceMatrix[3].x*.53+instanceMatrix[3].z*1.12);')}
 instance(grass,mat,low?4550:33000,()=>{
  const x=rng()*32-16,z=rng()*39-20,d=Math.abs(x-trail(z))+.36*noise(x,z)
  if(d<.82||rng()<.25*noise(x*.9,z*.9))return false
  dummy.position.set(x,height(x,z)-.052,z);dummy.rotation.y=rng()*6
  dummy.scale.setScalar(Math.min(1,(d-.8)*1.25)*(.48+rng()*.7))
  col.setHSL(.105+noise(x*.24,z*.24)*.035,.45,.27+rng()*.21)
 },false)
 const bark=new T.MeshStandardMaterial({color:0x463222}),pine=new T.MeshStandardMaterial({color:0x30443a,flatShading:true})
 const trees=[]
 instance(new T.CylinderGeometry(.06,.21,1,6),bark,low?83:170,()=>{
  const x=(rng()-.5)*68,z=rng()*64-40
  if(Math.abs(x)<9||noise(.1*x,.1*z)<-.2)return false
  const h=3+rng()*10,y=height(x,z);trees.push({x,y,z,h})
  dummy.position.set(x,y+h*.4,z);dummy.scale.y=h;blocks.push({x,z,radius:.23})
 })
 instance(new T.ConeGeometry(1,1,9,2),pine,trees.length*7,i=>{
  const {x,y,z,h}=trees[Math.floor(i/7)],t=(i%7)/7,r=(1-t*.78)*h*(.086+rng()*.095)
  dummy.position.set(x,y+h*(.35+t*.57),z);dummy.scale.set(r,h*(.26+rng()*.15),r);dummy.rotation.set(rng()*.15,rng()*6,rng()*.1)
  col.setScalar(.34+rng()*.69)
 })
 const map=glowTexture()
 const dust=particles(scene,{map,random:rng,count:low?260:750})
 const glowMat=new T.SpriteMaterial({map,color:0x89ffef,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 const lightMat=new T.MeshBasicMaterial({color:new T.Color(1.4,5,3),toneMapped:false})
 const bronze=new T.MeshStandardMaterial({color:0x996335,metalness:.84,roughness:.38})
 function mesh(g,m,parent,x,y,z){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
 }
 const altar=new T.Group();scene.add(altar)
 altar.position.set(0,height(0,-12)+2.6,-12)
 const trim=mesh(new T.TorusGeometry(3.09,.084,9,96),bronze,altar,0,0,0)
 const rim=mesh(new T.TorusGeometry(2.7,.023,8,96),lightMat,altar,0,0,.18)
 for(let i=0;i<28;i++){
  const a=2*Math.PI*i/28,r=3.18
  const block=mesh(new T.BoxGeometry(.68,.76,.76),rock,altar,r*Math.sin(a),r*Math.cos(a),0)
  block.rotation.z=-a;block.rotation.x=rng()*.14
  const mark=mesh(new T.BoxGeometry(.035,i%7===0?.56:.18,.02),i%7===0?lightMat:bronze,altar,0,0,0)
  mark.position.copy(block.position);mark.position.z=.414;mark.rotation.z=-a
 }
 for(const s of [-1,1]){
  for(const [dz,h] of [[0,4.3],[5,2.7],[11,1.65],[16,1.25]]){
   const x=s*(dz?3.9:4.6),z=-12+dz,y=height(x,z)
   const p=mesh(new T.BoxGeometry(.76,h,.81),rock,scene,x,y+h*.5-.1,z);p.rotation.z=s*.065
   mesh(new T.BoxGeometry(.88,.13,.9),bronze,scene,x-s*h*.03,y+h*.88,z)
   blocks.push({x,z,radius:.54})
  }
 }
 const lights=[5,-1,-7].map(z=>{
  const x=trail(z),y=height(x,z)+.91,group=new T.Group();scene.add(group);group.position.set(x,y,z)
  const sprite=new T.Sprite(glowMat);sprite.scale.setScalar(3.6);group.add(sprite)
  const gem=mesh(new T.OctahedronGeometry(.165),lightMat,group,0,0,0);gem.scale.y=1.9
  const ring=mesh(new T.TorusGeometry(.32,.016,6,36),bronze,group,0,0,0)
  const point=new T.PointLight(0x5dfbe8,3,2.8);group.add(point)
  return {group,ring,x,y,z}
 })
 const portal=mesh(new T.CircleGeometry(2.7,64),new T.MeshBasicMaterial({map,color:0x61fbe1,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending}),altar,0,0,.1)
 const open=active=>{portal.visible=active;rim.material=active?lightMat:bronze}
 open(false)
 return {height,blocks,lights,altar,open,update(t,dt){
  clock.value=t;dust(dt)
  lights.forEach(({group,y,ring},i)=>{group.position.y=y+.14*Math.sin(t*2+i);ring.rotation.y=t;ring.rotation.z=t*.54})
  trim.rotation.z=t*.04;rim.scale.setScalar(1+Math.sin(t)*.012)
 }}
}
