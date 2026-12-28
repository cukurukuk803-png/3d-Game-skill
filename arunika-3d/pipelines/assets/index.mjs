import * as T from '../../vendor/three.mjs'
import {clone} from '../../vendor/SkeletonUtils.mjs'
// Return a reusable copy in metres. Only clones materials receiving a new tint.
export function variant(model,{height=1,yaw=0,tint={}}={}){
 const node=clone(model),container=new T.Group(),root=new T.Group()
 const bounds=new T.Box3().setFromObject(node,true),center=bounds.getCenter(new T.Vector3())
 if(!(height>0&&bounds.max.y>bounds.min.y))throw RangeError('Tinggi model')
 node.position.sub(new T.Vector3(center.x,bounds.min.y,center.z))
 node.traverse(m=>{
  if(m.isMesh&&Object.hasOwn(tint,m.material.name)){
   m.material=m.material.clone();m.material.color.set(tint[m.material.name])
  }
 })
 container.scale.setScalar(height/(bounds.max.y-bounds.min.y))
 container.rotation.y=yaw;container.add(node);root.add(container);return root
}
// Shelf packing with a 2 px repeated border. Input images must already be decoded.
export function atlas(images,size=2048){
 if(!Number.isInteger(size)||size<32||size>8192)throw RangeError('Atlas size')
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d'),uv=new Map()
 let x=0,y=0,row=0
 for(const [id,img] of Object.entries(images).sort((a,b)=>b[1].height-a[1].height)){
  const {width:w,height:h}=img
  if(x+w+4>size){y+=row;row=0;x=0}
  if(w+4>size||y+h+4>size)throw RangeError('Atlas penuh')
  ctx.drawImage(img,x+2,y+2)
  for(const s of [0,1]){
   ctx.drawImage(img,s*(w-1),0,1,h,x+s*(w+2),y+2,2,h)
   ctx.drawImage(img,0,s*(h-1),w,1,x+2,y+s*(h+2),w,2)
  }
  uv.set(id,{offset:[(x+2)/size,1-(y+2+h)/size],scale:[w/size,h/size]})
  x+=w+4;row=Math.max(row,h+4)
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 return {canvas,texture,uv}
}
export function remapUV(geometry,rect){
 const copy=geometry.clone(),attr=copy.attributes.uv
 if(!attr)throw Error('Mesh tidak punya UV')
 for(let i=0;i<attr.count;i++)attr.setXY(i,rect.offset[0]+rect.scale[0]*attr.getX(i),rect.offset[1]+rect.scale[1]*attr.getY(i))
 return copy
}
