import * as T from '../../vendor/three.mjs'
import {instances,levels} from '../../engine/rendering/index.mjs'
export const palette={grass:0x75b184,stone:0x526588,sand:0xf6c888,bark:0x804839,canopy:0x257e67,tile:0xcd5b3e}
export function heightmap(samples,width,depth,scale=1,spacing=1){
 if(width<2||depth<2||width*depth!==samples.length||!(spacing>0))throw Error('Heightmap tidak cocok')
 return (x,z)=>{
  const u=T.MathUtils.clamp(x/spacing,0,width-1),v=T.MathUtils.clamp(z/spacing,0,depth-1)
  const i=Math.min(Math.floor(u),width-2),j=Math.min(Math.floor(v),depth-2),a=j*width+i
  const row=k=>T.MathUtils.lerp(samples[k],samples[k+1],u-i)
  return scale*T.MathUtils.lerp(row(a),row(a+width),v-j)
 }
}
export function terrain(size,x,z,n,height,colors=palette){
 const geo=new T.PlaneGeometry(size,size,n,n).rotateX(-Math.PI/2)
 const pos=geo.attributes.position,c=[],sand=new T.Color(colors.sand),rock=new T.Color(colors.stone)
 for(let i=0;i<pos.count;i++){
  const u=x+pos.getX(i),v=z+pos.getZ(i),h=height(u,v)
  // Match the 6-cell coarse edge so adjacent chunks cannot leave cracks.
  const step=size/6,edge=(p,fn)=>{const a=Math.floor(p/step)*step;return T.MathUtils.lerp(fn(a),fn(a+step),(p-a)/step)}
  const y=Math.abs(pos.getX(i))===size/2?edge(v,b=>height(u,b)):Math.abs(pos.getZ(i))===size/2?edge(u,a=>height(a,v)):h
  pos.setY(i,y)
  const tint=new T.Color(colors.grass).lerp(sand,T.MathUtils.smoothstep(-h,.08,.65))
   .lerp(rock,T.MathUtils.smoothstep(h,.7,2)).multiplyScalar(1+Math.sin(u*2+v)*.045)
  c.push(tint.r,tint.g,tint.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals()
 return geo
}
export function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export function ground(seed){
 return (x,z)=>.22*Math.sin(x*.33+seed)*Math.cos(z*.3)+.15*Math.sin(z*.37)
 -T.MathUtils.smoothstep(Math.abs(x),8,15)*(.32+.99*Math.cos(x*.074+z*.105))
}
// Physics samples the same seeded world as the renderer, including unloaded tiles.
export function obstacles(cfg, height) {
  const excluded = [cfg.spawn, cfg.home, ...cfg.beacons, ...cfg.enemies]
  const reserved = (x,z) => excluded.some(([a,b]) => Math.hypot(x-a,z-b) < 3.6)
  const cache = new Map()
  function tile(i, j) {
    const key = i + ',' + j
    if (cache.has(key)) return cache.get(key)
    const rows = []
    const rand = seed(cfg.seed + Math.imul(i,747796405) + Math.imul(j,2891336453))
    for (let n = 0; n < 43; n++) {
      const x = (i + rand()) * 24, z = (j + rand()) * 24, h = height(x,z)
      if (h < -0.18 || Math.abs(x) < 3.4 || reserved(x,z)) continue
      const s = .65 + rand()*.9, tree = n % 4 === 0
      rows.push({x,z,h,s,n,tree,radius:s*(tree ? .16 : .38),yaw:rand()*6})
    }
    cache.set(key, rows)
    return rows
  }
  const fixed = []
  if (cfg.surface === 'track') {
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8
      fixed.push({x:24*Math.sin(a), z:24*Math.cos(a), tree:true, radius:1.35})
    }
  }
  if (cfg.sketchfab) {
    for (const [key,dx] of [['environment', -5], ['prop', 5]]) {
      // Keep a clear approach to quest markers, even in custom levels.
      const x = cfg.spawn[0]+dx
      const offsets = [4,3]
      for (let d=5; d<cfg.limit; d++) offsets.push(d)
      const z = offsets.map(d=>cfg.spawn[1]-d).find(candidate =>
        Math.max(Math.abs(x),Math.abs(candidate)) < cfg.limit-1 && !reserved(x,candidate) &&
        (cfg.surface !== 'hills' || height(x,candidate) >= -.18))
      if (z === undefined) throw Error('Tidak ada posisi aman untuk model Sketchfab: '+key)
      excluded.push([x,z])
      fixed.push({key,x,z,tree:dx<0,radius:dx<0 ? 1 : .8,
        h:cfg.surface === 'sky' ? cfg.platforms[0][2] : height(x,z)})
    }
  }
  function nearby(x,z) {
    const items = [...fixed]
    if (cfg.surface === 'hills')
      for (let i=Math.floor((x-2)/24); i<=Math.floor((x+2)/24); i++)
        for (let j=Math.floor((z-2)/24); j<=Math.floor((z+2)/24); j++)
          items.push(...tile(i,j))
    return items
  }
  function move(body, from, radius=.36) {
    const dx=body.x-from.x, dz=body.z-from.z
    const distance=Math.hypot(dx,dz)
    // A respawn is a teleport, not a sweep through the whole level.
    if (!distance || distance > 10) return
    const steps=Math.ceil(distance/.2)
    let x=from.x, z=from.z
    for(let step=0;step<steps;step++) {
      x+=dx/steps
      z+=dz/steps
      const local=nearby(x,z)
      for(let pass=0;pass<3;pass++) {
        let contact=false
        for(const o of local) {
          const ax=x-o.x, az=z-o.z, limit=o.radius+radius
          if(ax*ax+az*az >= limit*limit) continue
          const d=Math.hypot(ax,az)
          x=o.x+(d ? ax/d : 1)*limit
          z=o.z+(d ? az/d : 0)*limit
          contact=true
        }
        if(!contact)break
      }
    }
    body.x=x
    body.z=z
  }
  return {tile, fixed, move}
}
export function tiles(height,cfg,low=false,field=obstacles(cfg,height)){
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),solid=new T.MeshLambertMaterial({flatShading:true})
 const trunk=new T.CylinderGeometry(.086,.16,1,6),crown=new T.IcosahedronGeometry(1,0),stone=new T.DodecahedronGeometry(1,0)
 function load({i,j,size}){
  const node=new T.Group(),x=(i+.5)*size,z=(j+.5)*size
  node.position.set(x,0,z)
  const fine=terrain(size,x,z,low?12:24,height),coarse=terrain(size,x,z,6,height)
  const floor=levels([[new T.Mesh(fine,mat),0],[new T.Mesh(coarse,mat),32]])
  floor.children.forEach(m=>m.receiveShadow=true);node.add(floor)
  const logs=[],leaves=[],rocks=[]
  for(const {x:wx,z:wz,n,s,h,tree,yaw} of field.tile(i,j)){
   const u=wx-x,v=wz-z
   if(tree){
    logs.push({position:[u,h+s,v],scale:[s,2*s,s],color:palette.bark})
    for(let k=0;k<2;k++)leaves.push({position:[u+k*.46,h+s*(2.6-k*.67),v],scale:[s*1.14,s*1.25,s],yaw,color:[0x3a9b79,0x207466,0x96c765,0x53a96a][n%3+k]})
   }else rocks.push({position:[u,h,v],scale:[s*.38,s*.32,s*.32],yaw,color:n%2?palette.stone:0xb6d874})
  }
  const batches=[]
  for(const [geo,poses] of [[trunk,logs],[crown,leaves],[stone,rocks]]){
   if(!poses.length)continue
   const set=instances(geo,solid,poses);set.castShadow=!low;set.receiveShadow=true;node.add(set);batches.push(set)
  }
  return {node,bytes:batches.reduce((n,b)=>n+76*b.count,0)+[fine,coarse].reduce((n,g)=>n+g.attributes.position.count*44+g.index.array.byteLength,0),free(){
   fine.dispose();coarse.dispose();batches.forEach(b=>b.dispose())
  }}
 }
 return {load,dispose(){for(const m of [mat,solid,trunk,crown,stone])m.dispose()}}
}
export function house(floors=1,roof=palette.tile){
 const root=new T.Group(),geo=new T.BoxGeometry(),poses=[]
 const box=(x,y,z,w,h,d,color)=>poses.push({position:[x,y,z],scale:[w,h,d],color})
 for(let i=0;i<floors;i++){
  box(0,i*2.5+1.25,0,4,2.5,3,0xffe8b3)
  for(const s of [-1,1])box(s*1.27,i*2.5+1.47,1.53,.72,.9,.1,0x31516e)
  box(0,i*2.5+2.36,0,4.24,.2,3.25,0x844637)
 }
 box(0,.96,1.57,.94,1.92,.16,0x794638)
 for(let i=0;i<5;i++)box(0,floors*2.5+i*.24,0,4.7,.29,3.74-i*.68,roof)
 const set=instances(geo,new T.MeshLambertMaterial(),poses);set.castShadow=true;root.add(set);return root
}
