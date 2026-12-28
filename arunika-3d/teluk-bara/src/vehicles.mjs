import {T,mat,group,mesh,tex,cube,cyl,disk,ball,facet,shadow} from './art.mjs'
const black=mat(0x11131e),rim=mat(0xa0acb5),rubber=mat(0x12101a),hot=mat(0xff2c31,true),white=mat(0xfffadd,true),amber=mat(0xffbf49,true)
const box=(p,m,x,y,z,w,h,d)=>mesh(cube,m,p,x,y,z,w,h,d)
const glass=new T.MeshPhongMaterial({color:0x122033,specular:0xafa8cd,shininess:110,reflectivity:.43,side:T.DoubleSide})
const plate=new T.MeshBasicMaterial({map:tex(256,72,(c,w,h)=>{
 c.fillStyle='#17172a';c.fillRect(0,0,w,h);c.strokeStyle='#e0decb';c.lineWidth=4;c.strokeRect(3,3,w-6,h-6)
 c.fillStyle='#fee3c7';c.font='bold 46px monospace';c.textAlign='center';c.fillText('TB  07  R',128,52)
})})
const paints=new Map()
function paint(hex){
 if(!paints.has(hex))paints.set(hex,new T.MeshPhongMaterial({color:hex,shininess:52,specular:0x969BB1,reflectivity:.24,side:T.DoubleSide}))
 return paints.get(hex)
}
function chassis(profiles){
 // Cross-sections in metres, nose towards -Z.
 const rows=profiles.map(([z,w,h])=>[
  [-w*.9,.185,z],[-w,.31,z],[-w,h-.13,z],[-.9*w,h,z],[-.65*w,h+.034,z],[.65*w,h+.034,z],[.9*w,h,z],[w,h-.13,z],[w,.31,z],[w*.9,.185,z]
 ])
 const cap=r=>r.map(([x,,z])=>[x,.185,z])
 return facet([cap(rows[0]),...rows,cap(rows.at(-1))])
}
const shape=chassis([[-2.34,.84,.54],[-2.14,1,.65],[-1.54,1.047,.81],[-.92,.979,.84],[.28,.985,.84],[1.39,1.066,.93],[1.93,1.02,.88],[2.24,.98,.83]])
const hood=chassis([[-2.4,.91,.84],[-2.27,1,.94],[-1.81,1.01,1.03],[1.95,1.04,1.03],[2.27,.99,.96]])
const wheels=new T.CylinderGeometry(.373,.373,.29,26)
const carCache=new Map()
function makeCar(type,color,cop,detail,glow){
 const root=group(),body=group(root),suv=type===2,alt=type===1,coat=paint(cop?0x263752:color)
 const hi=suv?1.62:alt?1.29:1.34,base=suv?1.01:.85
 mesh(suv?hood:shape,coat,body)
 box(body,black,0,.192,0,1.92,.115,4.52)
 const rear=suv?2.14:alt?1.74:1.51
 const cabin=[[-1.16,.915,base],[-.35,.745,hi-.04],[-.12,.748,hi],[suv?1.74:.64,.75,hi-.014],[rear,.92,base+.018]]
 mesh(facet(cabin.map(([z,w,h])=>[[-.92,base-.11,z],[-w,h,z],[w,h,z],[.92,base-.11,z]])),glass,body)
 box(body,cop?white:coat,0,hi-.012,suv?.715:.175,1.516,.059,suv?2.12:1.025)
 const panel=group(body,0,suv?.716:.62,2.26)
 box(panel,black,0,0,0,1.89,.23,.055)
 const lamps=[]
 for(const sign of [-1,1]){
  box(body,black,sign*.982,.206,.02,.112,.134,2.29)
  const light=box(panel,hot,sign*.602,.012,.047,.67,.074,.03);lamps.push(light)
  box(body,white,sign*.65,suv?.71:.45,suv?-2.41:-2.342,.49,.093,.026)
  if(detail){
   box(panel,hot,sign*.868,-.036,.05,.133,.095,.033)
   box(body,black,sign*.484,.239,2.269,.41,.202,.098)
   for(const ex of [.412,.553]){
    const tail=mesh(disk,rim,body,ex*sign,.222,2.337,.072,.127,.072);tail.rotation.x=Math.PI/2
    mesh(disk,black,body,ex*sign,.222,2.41,.055,.016,.055).rotation.x=Math.PI/2
   }
   const spr=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff2517,opacity:.62,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   spr.position.set(.66*sign,0,.09);spr.scale.set(1.33,.47,1);panel.add(spr)
   for(let i=0;i<4;i++){
    const [z,w,h]=cabin[i],[z1,w1,h1]=cabin[i+1]
    const a=new T.Vector3(w*sign,h,z),b=new T.Vector3(w1*sign,h1,z1)
    const rail=box(body,coat,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,.065,.073,a.distanceTo(b)+.05)
    rail.lookAt(b)
   }
   box(body,black,.991*sign,base-.098,.318,.035,.038,.23)
   box(body,black,sign*.888,base+.148,.455,.076,.445,.08).rotation.z=sign*.29
   box(body,coat,sign*1.075,base+.096,-.615,.244,.11,.177)
   box(body,black,sign*1.085,base+.1,-.516,.168,.07,.019)
   box(body,black,sign*.76,.242,-2.25,.34,.134,.16)
   box(body,amber,sign*.976,.543,-1.964,.047,.06,.15)
   for(let j=0;j<3;j++)box(body,black,sign*1.013,.49,.72+j*.103,.039,.244,.04).rotation.x=.31
  }
  if(cop)box(body,mat(0xe8e9e8),sign*.986,.54,.1,.041,.49,1.69)
 }
 if(detail||cop){
  box(body,black,0,.32,-2.32,1.14,.19,.072);box(body,black,0,.154,-2.305,1.95,.055,.26)
  box(body,plate,0,.395,suv?2.301:2.255,.517,.145,.018)
  for(let i=-2;i<3;i++)box(body,rim,i*.064,base-.245,2.303,.038,.043,.01)
  if(alt||!suv){
   for(let s of [-1,1])box(body,black,s*.668,.974,1.95,.071,.24,.18)
   box(body,alt?black:coat,0,1.102,1.95,2.138,.079,.28)
   for(let i=0;i<4;i++)box(body,black,0,1.012+.066*i,1.316-.123*i,1.44,.038,.08)
  }
  for(let s of [-1,1])box(body,black,s*.727,.529,2.264,.53,.031,.022)
  if(alt)for(let s of [-1,1])box(body,black,s*.19,hi+.02,.17,.236,.01,1.02)
 }
 if(cop){
  box(body,black,0,hi+.1,.18,1.29,.124,.25)
  for(const side of [-1,1]){
   const g=group(body,side*.33,hi+.22,.18);g.name=side>0?'red':'blue'
   const color=side>0?0xff183c:0x449cff
   box(g,mat(color,true),0,0,0,.611,.166,.224)
   const spr=new T.Sprite(new T.SpriteMaterial({map:glow,color,opacity:.98,blending:T.AdditiveBlending,depthWrite:false}))
   spr.scale.setScalar(3.3);g.add(spr)
  }
 }
 for(const s of [-1,1])for(const z of [-1.459,1.423]){
  const a=group(root,s*.964,.373,z);a.name=z<0?'front':'back'
  const b=group(a);b.name='spin'
  mesh(wheels,rubber,b).rotation.z=Math.PI/2
  mesh(detail?disk:cyl,detail?rim:black,b,s*.141,0,0,.264,.025,.264).rotation.z=Math.PI/2
  if(detail){
   mesh(disk,black,b,s*.164,0,0,.231,.025,.231).rotation.z=Math.PI/2
   mesh(cyl,amber,b,s*.185,0,0,.064,.022,.064).rotation.z=Math.PI/2
   for(let k=0;k<7;k++){
    const n=k*Math.PI*2/7
    box(b,rim,s*.181,Math.cos(n)*.148,Math.sin(n)*.148,.033,.195,.036).rotation.x=n-.13
   }
  }
 }
 shadow(root)
 return root
}
export function automobile(scene,c,glow,detail=true,cop=false){
 glass.envMap=scene.environment;glass.combine=T.MixOperation;glass.reflectivity=.22
 const coat=paint(cop?0x263752:c.color);coat.envMap=scene.environment;coat.combine=T.AddOperation;coat.reflectivity=.155
 const key=[c.type,c.color,detail,cop].join(':')
 if(!carCache.has(key))carCache.set(key,makeCar(c.type,c.color,cop,detail,glow))
 const root=carCache.get(key).clone()
 root.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=detail;m.receiveShadow=true}})
 const wheels=root.children.filter(o=>o.name==='front'||o.name==='back')
 const body=root.children[0];scene.add(root)
 const red=cop?root.getObjectByName('red'):null,blue=cop?root.getObjectByName('blue'):null
 return {root,update(p,t){
  root.position.set(p.x,.015,p.z);root.rotation.y=-p.yaw
  body.rotation.z=p.lean||0;body.rotation.x=p.brake&&p.speed>3?-.031:0
  if(cop){red.visible=Math.sin(t*19)>-.35;blue.visible=!red.visible}
  if(detail)for(const w of wheels){w.rotation.y=w.name==='front'?-.386*(p.steer||0):0;w.children[0].rotation.x=-p.angle||0}
 }}
}
export function walker(scene,shirt,hero=false){
 const root=group(scene),trunk=group(root,0,.91,0),sh=mat(shirt),pants=mat(0x20314a),skin=mat(hero?0x9e563a:0xbb7956)
 box(trunk,sh,0,.315,0,.474,.586,.259)
 box(trunk,pants,0,.015,0,.42,.19,.249)
 const head=group(trunk,0,.764,0)
 mesh(ball,skin,head,0,0,-.035,.158,.211,.164)
 mesh(ball,black,head,0,.109,-.005,.176,.133,.172)
 box(head,black,0,.048,.082,.277,.175,.102)
 if(hero){
  mesh(disk,sh,head,0,.158,-.022,.188,.072,.184)
  box(head,black,0,.136,-.169,.281,.033,.203)
  box(head,black,0,.014,-.183,.261,.064,.024)
  box(trunk,mat(0xffe6a7),0,.36,.136,.441,.11,.035)
  box(trunk,black,0,.32,.165,.355,.429,.15)
  box(trunk,mat(0x17c4c6),0,.375,.251,.29,.071,.022)
 }
 const limbs=[]
 for(const side of [-1,1]){
  const hip=group(trunk,side*.122,-.016,0),knee=group(hip,0,-.439,0),arm=group(trunk,side*.303,.519,0),elbow=group(arm,0,-.298,0)
  box(hip,pants,0,-.20,0,.186,.474,.212);box(knee,pants,0,-.17,0,.16,.387,.162)
  box(knee,mat(0xf7eddb),0,-.375,-.061,.179,.122,.306)
  box(arm,sh,0,-.093,0,.163,.34,.192)
  box(elbow,skin,0,-.123,0,.132,.334,.141)
  limbs.push({arm,elbow,hip,knee,side})
 }
 if(hero)root.traverse(m=>{if(m.isMesh)m.castShadow=true})
 shadow(root,1.58,1.21)
 return {root,update(p,t){
  const ratio=Math.min(1,(p.speed||0)/4),step=t*(p.speed>6?14:9)
  root.position.set(p.x,p.y||.015,p.z);root.rotation.y=-p.yaw
  trunk.position.y=.91+Math.abs(Math.cos(step))*.071*ratio;trunk.rotation.x=-ratio*.118
  for(const {arm,elbow,hip,knee,side} of limbs){
   const s=Math.sin(step)*side*ratio
   hip.rotation.x=s*.717;knee.rotation.x=-Math.max(0,-Math.cos(step)*side)*ratio*.88
   arm.rotation.x=-s*.59;elbow.rotation.x=.3+ratio*.55
  }
 }}
}
