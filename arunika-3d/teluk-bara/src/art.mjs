import * as T from '../lib/three.mjs'
export {T}
export const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,14),disk=new T.CylinderGeometry(1,1,1,26),ball=new T.SphereGeometry(1,14,10)
export function mesh(g,m,p,x=0,y=0,z=0,w=1,h=1,d=1){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o
}
export function tex(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t
}
const mats=new Map()
export function mat(hex,basic=false){
 const key=hex+'-'+basic
 if(!mats.has(key))mats.set(key,basic?new T.MeshBasicMaterial({color:hex}):new T.MeshLambertMaterial({color:hex}))
 return mats.get(key)
}
export function glowMap(){
 return tex(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [k,v] of [[0,1],[.08,.9],[.23,.4],[.45,.14],[.75,.05],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
let blobMat
export function shadow(parent,w=3.4,d=6.2){
 blobMat??=new T.MeshBasicMaterial({map:tex(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#0d071cec');g.addColorStop(.54,'#160e20bc');g.addColorStop(1,'#18092800')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }),transparent:true,depthWrite:false})
 const o=mesh(new T.PlaneGeometry(w,d),blobMat,parent,0,.026,0);o.rotation.x=-Math.PI/2
}
export function geometry(vertices,indices){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));if(indices)g.setIndex(indices);g.computeVertexNormals();return g
}
export function facet(rows){
 const a=[]
 for(let r=0;r<rows.length-1;r++){
  const v=rows[r],b=rows[r+1]
  for(let i=0;i<v.length-1;i++)a.push(...v[i],...v[i+1],...b[i],...b[i],...v[i+1],...b[i+1])
 }
 return geometry(a)
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
}
export function reflection(){
 const env=tex(512,256,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#5b80df'],[.32,'#ffe3c9'],[.455,'#ff9c63'],[.50,'#664575'],[.55,'#72416b'],[1,'#202131']])gradient.addColorStop(t,col)
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=19){const n=Math.sin(i*1.2)*21+36;c.fillStyle='#263355';c.fillRect(i,138-n,16,n)
   c.fillStyle='#fff3df';c.fillRect(i+14,138-n,2,n)}
  c.fillStyle='#fff4cf';c.fillRect(220,85,16,25)
 })
 env.mapping=T.EquirectangularReflectionMapping;return env
}
