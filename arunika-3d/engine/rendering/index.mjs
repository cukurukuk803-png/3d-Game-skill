import * as T from '../../vendor/three.mjs'
export function instances(geometry,material,poses){
 const set=new T.InstancedMesh(geometry,material,poses.length),node=new T.Object3D()
 poses.forEach((p,i)=>{
  node.position.set(...p.position);node.rotation.set(0,p.yaw||0,0);node.scale.set(...(p.scale||[1,1,1]))
  node.updateMatrix();set.setMatrixAt(i,node.matrix)
  if(p.color!==undefined)set.setColorAt(i,new T.Color(p.color))
 })
 set.computeBoundingSphere();return set
}
export function levels(models){
 const lod=new T.LOD()
 for(const [node,distance] of models)lod.addLevel(node,distance,.1)
 return lod
}
// Conservative opaque box test. All eight corners must be behind the same blocker.
export function hidden(camera,bounds,blockers){
 const eye=camera.position,ray=new T.Ray(),point=new T.Vector3(),hit=new T.Vector3()
 return blockers.some(box=>{
  if(box.containsPoint(eye)||box.intersectsBox(bounds))return false
  for(let n=0;n<8;n++){
   point.set((n&1?bounds.max:bounds.min).x,(n&2?bounds.max:bounds.min).y,(n&4?bounds.max:bounds.min).z)
   ray.origin.copy(eye);ray.direction.subVectors(point,eye).normalize()
   if(!ray.intersectBox(box,hit)||eye.distanceToSquared(hit)>=eye.distanceToSquared(point))return false
  }
  return true
 })
}
export function environment(scene){
 const sun=new T.DirectionalLight(0xffe1ae,2.1),sky=new T.HemisphereLight(0xfff2dd,0x8b8fa1,1.8)
 scene.add(sun,sky,sun.target);scene.fog=new T.FogExp2(0xb3e1ee,.025);scene.background=new T.Color()
 let wet=0
 return {sun,update(p,hour,weather,dt){
  const a=(hour-6)*Math.PI/12,k=Math.max(0,Math.sin(a))
  wet=T.MathUtils.damp(wet,weather==='storm'?1:weather==='rain'?.69:0,1.8,dt)
  sun.position.set(p.x+26*Math.cos(a),8+k*32,p.z-12)
  sun.target.position.set(p.x,0,p.z)
  sun.intensity=k*2.6*(1-.66*wet);sky.intensity=.95+k*1.34
  scene.background.set(0x24254b).lerp(new T.Color(0xffd792),Math.min(1,k*3))
   .lerp(new T.Color(0x72cdec),Math.min(1,k*1.8)).lerp(new T.Color(0x526a88),wet)
  scene.fog.color.copy(scene.background);scene.fog.density=.017+.022*wet
  return wet
 }}
}
export function sea(level,terrain){
 const wave=(x,z,t)=>level+.07*Math.sin(x*.83+t*2)+.045*Math.cos(z*1.7-t)
 return {wave,depth:(x,z,t)=>Math.max(0,wave(x,z,t)-terrain(x,z)),
  submerged:(p,t)=>Math.max(0,wave(p.x,p.z,t)-p.y)}
}
