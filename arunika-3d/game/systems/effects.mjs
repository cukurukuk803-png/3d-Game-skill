import * as T from '../../vendor/three.mjs'
export function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [t,a] of [[0,1],[.055,.95],[.13,.55],[.32,.19],[.7,.045],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
export function particles(scene,{count=450,size=.2,color=0xffd777,map,wind=.32,span=36,rain=false,random=Math.random}={}){
 const pos=new Float32Array(count*3)
 for(let i=0;i<count;i++){pos[i*3]=(random()-.5)*span;pos[i*3+1]=random()*8;pos[i*3+2]=(random()-.5)*span}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3))
 const dots=new T.Points(g,new T.PointsMaterial({size,map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.86}))
 dots.frustumCulled=false;scene.add(dots)
 return dt=>{for(let i=0;i<pos.length;i+=3){
  pos[i]=((pos[i]+span*1.5+wind*dt)%span)-span/2
  pos[i+1]=(pos[i+1]+8+dt*(rain?-9:.24+.13*Math.sin(i)))%8
 }g.attributes.position.needsUpdate=true}
}
