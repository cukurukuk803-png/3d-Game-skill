import {clamp,damp} from '../lib/motion.mjs'
export const S=76, L=3*S, border=L+11, TAU=Math.PI*2
export const roads=[-3,-2,-1,0,1,2,3].map(a=>a*S)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const facing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const nearRoad=x=>clamp(Math.round(x/S)*S,-L,L)
export const road=(x,z)=>Math.min(Math.abs(x-nearRoad(x)),Math.abs(z-nearRoad(z)))<10
export function rng(n=8248){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export const lots=[],walls=[]
export const parks=new Set(['1,-1','-1,1','0,-3','-3,-2','2,1'])
const random=rng()
for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
 const x=(i+.5)*S,z=(j+.5)*S,id=i+','+j
 const green=parks.has(id),height=6+random()*12+(i>=-1&&i<=1&&j<1?random()*38:0)
 lots.push({x,z,i,j,green,height})
 if(!green)walls.push({x,z,w:24,h:24,top:height})
 else walls.push({x,z,w:9,h:9,top:3})
}
export const trees=[]
for(let z=-L;z<L;z+=S)for(const f of [19,38,57]){
 trees.push({x:L+12.8,z:z+f})
 if(f===38)trees.push({x:L-12,z:z+f})
}
export const paints=[0x05c7cf,0xf3502a,0xefe4c4,0x364d95,0xffbf24,0x9d5ba2,0x43bc84]
export const styles=[
 {name:'Sagara GT',max:40,acc:14,grip:6.8},
 {name:'Kilat RS',max:46,acc:16,grip:5.25},
 {name:'Lintas 4X',max:34,acc:12,grip:8.1}
]
export const tasks=[
 ['Ambil tas di halte','Turun dari mobil dan dekati tas',L+11,35,0],
 ['Antar ke Pelabuhan','Bawa tas ke penanda kuning',-S,-L,2100],
 ['Putuskan pengejaran','Jauhi patroli selama 7 detik',0,0,1500],
 ['Pulang ke garasi','Masuk ke area garasi di selatan',-2*S,L,3200]
]
export function district(p){
 if(p.x>L-34)return 'Pantai Lazuardi'
 if(p.z<-S*1.7)return 'Pelabuhan Arus'
 if(p.x<-S*1.5)return 'Kampung Mesin'
 if(p.z>S*1.5)return 'Taman Selatan'
 return 'Pusat Teluk'
}
export function block(p,r){
 const x0=p.x,z0=p.z
 p.x=clamp(p.x,-border+r,L+16-r);p.z=clamp(p.z,-border+r,border-r)
 for(const b of walls){
  const dx=p.x-b.x,dz=p.z-b.z
  const px=b.w+r-Math.abs(dx),pz=b.h+r-Math.abs(dz)
  if(px>0&&pz>0){
   if(px<pz)p.x+=Math.sign(dx||1)*px
   else p.z+=Math.sign(dz||1)*pz
  }
 }
 for(const t of trees)pushOut(p,t,r+.28)
 for(const z of [-S-28,35,2*S+10]){
  if(Math.abs(p.z-z)<3.25+r&&p.x>L+13.2-r)p.x=L+13.2-r
 }
 return Math.hypot(p.x-x0,p.z-z0)
}
function pushOut(p,b,min){
 const dx=p.x-b.x,dz=p.z-b.z
 if(Math.abs(dx)>min||Math.abs(dz)>min)return false
 const d=Math.hypot(dx,dz)
 if(d>=min)return false
 if(!d){p.x+=min;return true}
 p.x=b.x+min*dx/d;p.z=b.z+min*dz/d;return true
}
function car(x,z,yaw,type,color,id){
 return {x,z,yaw,type,color,id,speed:0,side:0,boost:100,hp:100,angle:0,lean:0,brake:false,steer:0,slip:0}
}
const spots=[[L-4,2*S+36,0],[L-8,13,0],[2*S+8,S+30,Math.PI],[-S-8,-L+26,0],[S-18,-S+8,Math.PI/2],[8,-35,Math.PI],[-L+21,8,Math.PI/2],[-S+19,2*S-8,-Math.PI/2],[S+18,L-8,Math.PI/2],[8,L-22,Math.PI],[-2*S+8,25,0],[-L+8,-S-30,Math.PI],[S-8,-L+38,0],[L-8,-S-18,0]]
const cachePoints=[[L-12,95],[S+12,40],[L-33,-S-12],[-18,-L+12],[-2*S+12,-S+24],[-L+12,30],[98,L-12],[-92,2*S-12],[-L+20,-L+12],[12,18],[-S+12,108],[38,-S+12]]
export function trafficAt(c,t){
 const route=c.path
 let d=(c.start+t*c.rate)%c.perimeter
 for(let i=0;i<4;i++){
  const a=route[i],b=route[(i+1)%4],len=dist(a,b)
  if(d<=len){
   const yaw=facing(a,b),to=facing(b,route[(i+2)%4]),from=facing(route[(i+3)%4],a)
   c.x=a.x+(b.x-a.x)*d/len;c.z=a.z+(b.z-a.z)*d/len
   c.yaw=yaw+turn(yaw,to)*.5*clamp((d-len+5)/5,0,1)+turn(yaw,from)*.5*clamp(1-d/5,0,1)
   return
  }
  d-=len
 }
}
// Pilih titik simpang berikutnya. Mobil patroli mengambil jalan, tidak menembus gedung.
export function nextJunction(p,t){
 const sx=nearRoad(p.x),sz=nearRoad(p.z),gx=nearRoad(t.x),gz=nearRoad(t.z)
 const dx=Math.abs(p.x-sx),dz=Math.abs(p.z-sz)
 if((Math.abs(t.x-sx)<10&&dx<9)||(Math.abs(t.z-sz)<10&&dz<9)||dist(p,t)<15)return {x:t.x,z:t.z}
 if(dx<3&&dz<3){
  if(sx===gx&&sz===gz)return {x:t.x,z:t.z}
  if(Math.abs(gx-sx)>Math.abs(gz-sz))return {x:sx+S*Math.sign(gx-sx),z:sz}
  return {x:sx,z:sz+S*Math.sign(gz-sz)}
 }
 if(dx<dz){
  const z=gz>p.z?Math.ceil(p.z/S)*S:Math.floor(p.z/S)*S
  return {x:sx,z:clamp(z,-L,L)}
 }
 const x=gx>p.x?Math.ceil(p.x/S)*S:Math.floor(p.x/S)*S
 return {x:clamp(x,-L,L),z:sz}
}
export function navigation(p,t){
 if(!t)return []
 const a={x:nearRoad(p.x),z:nearRoad(p.z)},b={x:nearRoad(t.x),z:nearRoad(t.z)}
 const vert=Math.abs(a.x-p.x)<Math.abs(a.z-p.z),endVert=Math.abs(b.x-t.x)<Math.abs(b.z-t.z)
 let mid
 if(vert&&endVert&&a.x===b.x)mid=[{x:a.x,z:t.z}]
 else if(!vert&&!endVert&&a.z===b.z)mid=[{x:t.x,z:a.z}]
 else if(vert!==endVert)mid=[vert?{x:a.x,z:b.z}:{x:b.x,z:a.z}]
 else if(vert)mid=[{x:a.x,z:b.z},b]
 else mid=[{x:b.x,z:a.z},b]
 return [p,...mid,t]
}
export class Game{
 constructor(mode='story',notify=()=>{}){
  this.notify=notify;this.mode=mode;this.t=0;this.level=0;this.cash=0;this.collected=0;this.alert=0;this.safe=0;this.hit=0;this.capture=0;this.clock=0;this.shake=0;this.elapsed=0;this.result=''
  this.cars=spots.map(([x,z,yaw],i)=>car(x,z,yaw,i%3,paints[i%paints.length],i));this.ride=this.cars[0]
  this.person={x:0,z:0,yaw:0,vy:0,y:0,speed:0}
  this.loot=cachePoints.map(([x,z])=>({x,z,taken:false}))
  this.traffic=[];this.cops=[]
  const rand=rng(7201)
  for(let i=0;i<28;i++){
   const x0=(-3+i%4)*S-4.4,z0=(-3+Math.floor(i/4)%4)*S-4.4
   const x1=Math.min(L+4.4,x0+(2+i%3)*S+8.8),z1=Math.min(L+4.4,z0+(2+(i+1)%3)*S+8.8)
   const path=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>({x,z}))
   const c={path,start:rand()*590,rate:7+rand()*6,perimeter:2*(x1-x0+z1-z0),color:paints[(i*3+2)%7],type:i%3}
   if(i===14){
    c.path=[{x:S-4.4,z:-S-4.4},{x:L+4.4,z:-S-4.4},{x:L+4.4,z:L+4.4},{x:S-4.4,z:L+4.4}]
    c.start=160.8+80.4+154;c.perimeter=(160.8+312.8)*2;c.rate=8.4;c.color=0xf7583d
   }
   if(i===7){c.start=x1-x0+107-z0;c.rate=9.8}
   trafficAt(c,0);this.traffic.push(c)
  }
 }
 get p(){return this.ride||this.person}
 get target(){
  if(this.mode!=='story')return this.pin||null
  if(this.level>=tasks.length||this.level===2)return null
  const a=tasks[this.level];return {x:a[2],z:a[3]}
 }
 nearest(){
  let best=null,d=4.7
  for(const c of this.cars)if(dist(this.person,c)<d){d=dist(this.person,c);best=c}
  return best
 }
 swap(){
  if(this.result)return
  if(!this.ride){
   const c=this.nearest()
   if(c){this.ride=c;this.notify(styles[c.type].name,'enter');return true}
   this.notify('Dekati mobil yang terparkir');return false
  }
  const c=this.ride
  if(Math.abs(c.speed)>5){this.notify('Rem dulu untuk turun');return false}
  const bag=this.mode==="story"&&this.level===0?this.target:null
  const right=bag&&(bag.x-c.x)*Math.cos(c.yaw)+(bag.z-c.z)*Math.sin(c.yaw)>0
  for(const dir of right?[1,-1]:[-1,1]){
   const p={x:c.x+dir*1.94*Math.cos(c.yaw),z:c.z+dir*1.94*Math.sin(c.yaw)}
   if(block(p,.4)>.15||this.cars.some(b=>dist(p,b)<1.6))continue
   Object.assign(this.person,p,{yaw:c.yaw,speed:0,y:0,vy:0})
   c.speed=c.side=c.steer=c.lean=c.slip=0;c.brake=false;this.ride=null;this.notify('Jalan kaki','exit');return true
  }
  this.notify('Ruang di samping mobil terlalu sempit');return false
 }
 resetPos(){
  const p=this.p
  const sx=nearRoad(p.x),sz=nearRoad(p.z)
  if(Math.abs(p.x-sx)<Math.abs(p.z-sz)){p.x=sx;p.yaw=p.z<-L+16?Math.PI:0}
  else{p.z=sz;p.yaw=p.x>L-16?-Math.PI/2:Math.PI/2}
  p.speed=p.side=0
  if(this.ride){p.hp=Math.max(p.hp,65);this.cash=Math.max(0,this.cash-100)}
  this.notify('Kembali ke jalan')
 }
 pursue(stars){
  if(this.alert>=stars){this.safe=0;return}
  this.alert=stars;this.safe=0
  while(this.cops.length<stars){
   const p=this.p,x0=nearRoad(p.x),z0=nearRoad(p.z)
   const options=roads.flatMap(x=>roads.map(z=>({x,z}))).filter(b=>dist(b,p)>33&&dist(b,p)<118&&this.cops.every(c=>dist(c,b)>30))
   options.sort((a,b)=>dist(a,p)-dist(b,p))
   const o=options[0]||{x:x0,z:z0}
   this.cops.push({...o,yaw:facing(o,p),speed:10,type:1})
  }
  this.notify('Patroli mengejar! Jaga jarak.','alarm')
 }
 fail(why){
  if(this.result)return
  this.result=why;this.notify(why,'fail')
 }
 advance(){
  const a=tasks[this.level];this.cash+=a[4];this.level++
  if(this.level===1){this.clock=82;this.notify('Tas didapat! Kembali ke mobil.','take')}
  if(this.level===2){this.clock=0;this.pursue(2)}
  if(this.level===3)this.notify('Lolos! Bawa mobil ke garasi.','take')
  if(this.level===4){this.result='Selesai';this.notify('Kontrak selesai','take')}
 }
 tick(dt,k={}){
  if(this.result)return
  this.t+=dt;this.hit=Math.max(0,this.hit-dt);this.shake=Math.max(0,this.shake-dt*1.8)
  const p=this.p,c=this.ride,gas=(+!!k.up)-(+!!k.down),steer=(+!!k.right)-(+!!k.left)
  for(const a of this.traffic)trafficAt(a,this.t)
  if(c){
   const m=styles[c.type],v=c.speed
   c.boosting=k.turbo&&k.up&&c.boost>0&&v>2
   c.boost=clamp(c.boost+(c.boosting?-32:6)*dt,0,100)
   c.brake=!!k.stop||(k.down&&v>0)
   const drag=(.16*Math.abs(v)+1.55)*(road(c.x,c.z)?1:1.95)
   c.speed+=gas*(v*gas<0?30:m.acc+(c.boosting?19:0))*dt
   c.speed=Math.sign(c.speed)*Math.max(0,Math.abs(c.speed)-(drag+(k.stop?22:0))*dt)
   c.speed=clamp(c.speed,-12,Math.max(m.max+(c.boosting?13:0),v-dt*10))
   c.steer=damp(c.steer,steer,9,dt)
   const spin=c.steer*Math.sign(c.speed)*Math.min(1,Math.abs(c.speed)*.24)*(2.1-.019*Math.abs(v))*(k.stop?1.45:1)
   c.yaw+=spin*dt
   c.side=damp(c.side,-spin*Math.abs(v)*(k.stop?.31:.065),k.stop?4:m.grip,dt)
   c.slip=Math.abs(c.side);c.lean=damp(c.lean,spin*.041,6,dt)
   c.x+=(Math.sin(c.yaw)*c.speed+Math.cos(c.yaw)*c.side)*dt
   c.z+=(-Math.cos(c.yaw)*c.speed+Math.sin(c.yaw)*c.side)*dt
   c.angle+=c.speed*dt/.37
  }else{
   const a=k.view||0,d=Math.max(1,Math.hypot(steer,gas)),rate=(k.turbo?8.6:4.6)/d
   const vx=steer*Math.cos(a)+gas*Math.sin(a),vz=steer*Math.sin(a)-gas*Math.cos(a)
   p.x+=vx*rate*dt;p.z+=vz*rate*dt;p.speed=Math.hypot(vx,vz)*rate
   if(p.speed>.1)p.yaw+=turn(p.yaw,Math.atan2(vx,-vz))*(1-Math.exp(-18*dt))
   if(k.jump&&p.y===0)p.vy=5.1
   p.vy-=14*dt;p.y=Math.max(0,p.y+p.vy*dt);if(p.y===0)p.vy=0
  }
  const radius=c?1.48:.4
  let hard=block(p,radius)>.007,trafficHit=false
  for(const other of [...this.cars,...this.traffic]){
   if(other===p)continue
   if(pushOut(p,other,radius+1.29)){
    hard=true
    if(this.traffic.includes(other))trafficHit=true
   }
  }
  if(hard&&c&&Math.abs(c.speed)>2){
   if(!this.hit){
    const impact=Math.abs(c.speed)
    if(impact>6){c.hp=Math.max(0,c.hp-impact*.53);this.hit=.8;this.shake=Math.min(.95,impact*.03);this.notify('Benturan','bump')}
    if(trafficHit&&impact>13&&this.level!==3)this.pursue(1)
    if(c.hp<=0)this.fail('Mobil rusak')
   }
   c.speed*=-.19;c.side=0
  }
  block(p,radius)
  for(const l of this.loot)if(!l.taken&&dist(p,l)<3.5){
   l.taken=true;this.collected++;this.cash+=500
   if(c)c.hp=Math.min(100,c.hp+16)
   this.notify('+ Rp500.000  ·  Peti '+this.collected+'/12','take')
  }
  if(this.result)return
  const target=this.target
  if(this.mode==='story'&&this.level===1){
   this.clock-=dt;if(this.clock<=0){this.fail('Waktu habis');return}
  }
  if(this.mode==='story'&&target&&dist(p,target)<(this.level===0?2.65:10)){
   if((this.level===0&&!c)||(this.level!==0&&c))this.advance()
  }
  if(this.alert){
   let close=Infinity
   for(const a of this.cops){
    const g=nextJunction(a,p),d=dist(a,g),sp=Math.min(d,(this.level===2?21:18)*dt)
    if(d>.01){
     const yaw=facing(a,g);a.yaw+=turn(a.yaw,yaw)*(1-Math.exp(-7*dt))
     a.x+=(g.x-a.x)/d*sp;a.z+=(g.z-a.z)/d*sp;block(a,1.3)
    }
    pushOut(a,p,c?3.56:2.26)
    for(const other of this.cops)if(other!==a)pushOut(a,other,3.16)
    block(a,1.3)
    close=Math.min(close,dist(a,p))
   }
   this.safe=close>61?this.safe+dt:0
   this.capture=clamp(this.capture+((close<5.3&&Math.abs(p.speed)<13)?1:-1.8)*dt,0,3)
   if(this.capture>=3)this.fail('Tertangkap patroli')
   if(this.safe>=7){
    this.cops=[];this.alert=this.safe=this.capture=0
    if(this.mode==='story'&&this.level===2)this.advance()
    else this.notify('Patroli kehilangan jejak','take')
   }
  }
 }
}
