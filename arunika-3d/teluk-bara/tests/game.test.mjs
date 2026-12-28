import {Game,dist,turn,facing} from '../src/sim.mjs'
const dt=1/60
import test from 'node:test'
import assert from 'node:assert/strict'
function run(cruise,log=()=>{}){
const g=new Game('story',(s,e)=>log(g.t.toFixed(1),s,pos()))
const pos=()=>[g.p.x,g.p.z,g.p.yaw,g.p.speed,g.p.hp||0,g.safe].map(x=>x.toFixed(1)).join(' ')
function drive(x,z,limit,corner=2,exit=0,boost=false){
 const t=g.t
 let d
 while(!g.result&&g.t<t+22){
  const c=g.p,target={x,z}
  d=dist(c,target)
  if(d<corner){log('go',x,z,pos());return true}
  const angle=turn(c.yaw,facing(c,target))-c.steer*.137
  const speed=Math.min(limit,Math.sqrt(2*21*Math.max(0,d-corner)+exit*exit))
  const k={left:angle<-.024,right:angle>.024,up:c.speed<speed-.45,stop:c.speed>speed+.6,turbo:boost&&c.speed<limit-1}
  g.tick(dt,k)
 }
 return g.result==='Selesai'
}
if(!drive(235.8,35,cruise,1.2))return g
for(let n=0;n<21;n++)g.tick(dt,{stop:true})
if(!g.swap())return g
for(let n=0;n<80&&g.level===0;n++){
 const p=g.p
 g.tick(dt,{right:p.x<238.7,up:p.z>35.2,down:p.z<34.8})
}
if(g.level!==1)return g
for(let n=0;n<40&&!g.nearest();n++)g.tick(dt,{left:true})
if(!g.swap())return g
if(!drive(229,-228,cruise,9,12))return g
if(!drive(-152,-227,cruise+6,10,14))return g
drive(-152,228,40,5,10,true)
return g
}
test('Tamat tanpa teleport atau mengubah simulasi',()=>{
 const g=run(30)
 assert.equal(g.result,'Selesai')
 assert.equal(g.level,4);assert.equal(g.cash,6800);assert.ok(g.t<62)
 assert.equal(g.alert,0);assert.ok(g.ride.hp>0)
 const when=g.t;g.tick(dt,{up:true});assert.equal(g.t,when)
})
test('Menolak turun di kecepatan tinggi, rem lalu jalan kaki dan lompat',()=>{
 const g=new Game()
 for(let i=0;i<90;i++)g.tick(dt,{up:true,turbo:true})
 assert.ok(g.ride.speed>18);assert.ok(g.ride.boost<100);assert.equal(g.swap(),false)
 for(let i=0;i<130;i++)g.tick(dt,{stop:true})
 assert.equal(g.swap(),true);assert.equal(g.p,g.person)
 g.tick(dt,{jump:true});assert.ok(g.p.y>0)
 for(let i=0;i<70;i++)g.tick(dt)
 assert.equal(g.p.y,0);assert.ok(g.swap())
})
test('Tidak dapat mengambil tas sambil mengemudi dan gagal jika terlambat',()=>{
 const g=new Game()
 Object.assign(g.p,{x:238,z:35})
 g.tick(dt);assert.equal(g.level,0)
 assert.ok(g.swap());g.tick(dt);assert.equal(g.level,1)
 g.clock=.01;g.tick(dt);assert.equal(g.result,'Waktu habis')
})
test('Menunggu di dekat patroli berakhir dengan penangkapan',()=>{
 const g=new Game()
 g.pursue(1)
 for(let i=0;i<60*12;i++)g.tick(dt)
 assert.equal(g.result,'Tertangkap patroli')
 assert.ok(dist(g.p,g.cops[0])>3.1)
})
test('Jelajah bebas, akses mobil lain, peti sekali pakai, dan pemulihan bodi',()=>{
 const g=new Game('free')
 assert.equal(g.target,null);assert.equal(g.cars.length,14);assert.equal(g.loot.length,12)
 g.swap();Object.assign(g.person,{x:g.cars[3].x+2,z:g.cars[3].z});g.swap()
 assert.equal(g.ride,g.cars[3])
 g.ride.hp=45;Object.assign(g.ride,{x:g.loot[0].x,z:g.loot[0].z})
 for(let i=0;i<14;i++)g.tick(dt)
 assert.equal(g.cash,500);assert.equal(g.collected,1);assert.equal(g.ride.hp,61)
 g.resetPos();assert.equal(g.cash,400);assert.equal(g.ride.hp,65)
})
test('Benturan keras dan bodi rusak',()=>{
 const g=new Game('free')
 Object.assign(g.ride,{x:216,z:189,yaw:-Math.PI/2,hp:2,speed:38})
 for(let i=0;i<8;i++)g.tick(dt)
 assert.equal(g.result,'Mobil rusak')
})
test('Dua mode dapat disetel ulang dengan membuat permainan baru',()=>{
 const a=new Game('free');a.pursue(2);a.pin={x:0,z:0}
 const b=new Game()
 assert.equal(a.alert,2);assert.equal(b.alert,0);assert.equal(b.mode,'story')
 assert.ok(b.target.x>220);assert.notEqual(a.cars[0],b.cars[0])
})
