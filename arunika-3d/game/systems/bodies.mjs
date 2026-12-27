import * as C from '../../vendor/cannon-es.mjs'
export function rigidWorld(g=9.81){
 const world=new C.World({gravity:new C.Vec3(0,-g,0),allowSleep:true})
 world.broadphase=new C.SAPBroadphase(world)
 world.defaultContactMaterial.friction=.48
 world.defaultContactMaterial.restitution=.15
 const pairs=new Map()
 function add(shape,pos,mass=0,mesh){
   const body=new C.Body({mass,shape,position:new C.Vec3(...pos)})
   world.addBody(body);if(mesh)pairs.set(body,mesh)
   return body
 }
 return {world,box:(size,pos,mass,mesh)=>add(new C.Box(new C.Vec3(...size.map(x=>x*.5))),pos,mass,mesh),
 sphere:(r,pos,mass,mesh)=>add(new C.Sphere(r),pos,mass,mesh),
 spring(a,b,length=1,force=24){const s=new C.Spring(a,b,{restLength:length,stiffness:force,damping:3});const f=()=>s.applyForce();world.addEventListener('preStep',f);return ()=>world.removeEventListener('preStep',f)},
 remove(b){pairs.delete(b);world.removeBody(b)},
 update(dt){world.step(1/60,Math.min(dt,.1),6);for(const [b,m] of pairs){m.position.copy(b.interpolatedPosition);m.quaternion.copy(b.interpolatedQuaternion)}}}
}
