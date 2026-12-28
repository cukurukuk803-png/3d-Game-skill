import {tasks,styles,district,lots,roads,L,dist,navigation,turn,facing} from './sim.mjs'
import {clamp} from '../lib/motion.mjs'
export const $=id=>document.getElementById(id)
const text=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v}
export function cash(n){return 'Rp'+(n*1000).toLocaleString('id-ID')}
const teal='#53ece2',gold='#ffce55',red='#ff5465'
export function drawMap(game,big=false){
 const canvas=$(big?'big':'mini'),g=canvas.getContext('2d'),w=canvas.width,s=big?w/(2*L+56):w/203,p=game.p,target=game.target
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#24536a';g.fillRect(0,0,w,w)
 g.translate(w/2,w/2);g.scale(s,s)
 if(!big)g.translate(-p.x,-p.z)
 g.fillStyle='#d0a882';g.fillRect(L+12,-L-12,11,L*2+24)
 g.fillStyle='#706779';g.fillRect(-L-12,-L-12,2*L+24,2*L+24)
 for(const b of lots){
  g.fillStyle=b.green?'#376659':'#2a253e';g.fillRect(b.x-29,b.z-29,58,58)
  g.strokeStyle='#52465a';g.lineWidth=1.5;g.strokeRect(b.x-27,b.z-27,54,54)
 }
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='#a299a5';g.lineWidth=.91
 for(const x of roads){g.beginPath();g.moveTo(x,-L);g.lineTo(x,L);g.moveTo(-L,x);g.lineTo(L,x);g.stroke()}
 if(big){
  g.fillStyle='#c5c0cf';g.textAlign='center';g.font='bold 8px Barlow'
  for(const [title,x,z] of [['PELABUHAN',-38,-190],['PUSAT TELUK',38,-38],['GARASI',-190,190],['PANTAI',190,114],['TAMAN',38,190]])g.fillText(title,x,z)
 }
 if(target){
  g.beginPath();g.moveTo(p.x,p.z)
  for(const n of navigation(p,target))g.lineTo(n.x,n.z)
  g.strokeStyle='#58382e';g.lineWidth=5;g.stroke();g.strokeStyle=gold;g.lineWidth=3.1;g.stroke()
 }
 const dot=(x,z,r,c)=>{g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.lineWidth=1.3;g.strokeStyle='#28243a';g.stroke()}
 for(const a of game.cars)if(a!==game.ride)dot(a.x,a.z,3.3,teal)
 for(const a of game.loot)if(!a.taken){
  g.fillStyle='#fff6d2';g.font='11px Barlow';g.textAlign='center';g.fillText('✦',a.x,a.z+3)
 }
 for(const a of game.cops)dot(a.x,a.z,5,red)
 if(target){
  const k=big?1:Math.min(1,90/(dist(p,target)||1))
  g.save();g.translate(p.x+(target.x-p.x)*k,p.z+(target.z-p.z)*k);g.rotate(Math.PI/4)
  g.fillStyle=gold;g.fillRect(-5,-5,10,10);g.lineWidth=1.6;g.strokeStyle='#58382e';g.strokeRect(-5,-5,10,10);g.restore()
 }
 g.save();g.translate(p.x,p.z);g.rotate(p.yaw);g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();g.fillStyle='white';g.fill();g.strokeStyle='#19142c';g.lineWidth=1.6;g.stroke();g.restore()
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#19182e';g.fillRect(w/2-18,4,36,31);g.font='bold 23px Barlow';g.textAlign='center';g.fillStyle='white';g.fillText('U',w/2,28)
}
let wasCar,prevMap=-1
export function hud(game,view,cam){
 const c=game.ride,p=game.p,onFoot=!c,target=game.target,active=game.mode==='story',lvl=game.level
 const near=target&&dist(target,p)<17
 const task=tasks[lvl]
 text('area',district(p));text('money',cash(game.cash))
 text('phase',active?'MISI 0'+Math.min(lvl+1,4)+' / 04':'JELAJAH BEBAS')
 text('title',active&&task?task[0]:'Peti tersembunyi')
 text('detail',active&&task?lvl===0?(onFoot?'Jalan ke tas kuning':near?'Berhenti, lalu turun dari mobil':'Ikuti rute kuning ke halte'):lvl===2?'Jarak aman di atas 61 m':onFoot?'Masuk mobil untuk melanjutkan':task[1]:'Terkumpul '+game.collected+' dari 12 peti')
 text('clock',active&&lvl===1?' • '+Math.ceil(game.clock)+' dtk':'')
 let heat=''
 if(game.alert){
  const range=Math.min(...game.cops.map(a=>dist(a,p)))
  heat=game.capture>.15?'Tertangkap dalam '+(3-game.capture).toFixed(1)+' dtk':game.safe>0?'Lolos dalam '+Math.ceil(7-game.safe)+' dtk':'Patroli '+Math.round(range)+' m  ·  '+'⚠'.repeat(game.alert)
 }
 text('heat',heat)
 $('speed').hidden=onFoot
 if(c){
  text('km',String(Math.round(Math.abs(c.speed)*3.6)).padStart(3,'0'))
  text('car',(c.speed<-1?'R  /  ':'')+styles[c.type].name)
  $('boost').style.width=c.boost+'%';$('health').style.width=c.hp+'%'
 }
 if(!!c!==wasCar){
  wasCar=!!c
  function button(k,t){document.querySelector('[data-key='+k+']').textContent=t}
  button('swap',c?'Turun':'Naik');button('stop',c?'Rem':'Loncat');button('turbo',c?'N₂O':'Lari');button('up',c?'GAS':'▲')
  const lines=c?[['F','Turun'],['Shift','Nitro'],['Spasi','Rem tangan'],['M','Peta']]:[['F','Masuk'],['Shift','Lari'],['Spasi','Lompat'],['M','Peta']]
  $('tip').innerHTML=lines.map(([key,op])=>'<span><kbd>'+key+'</kbd>'+op+'</span>').join('')
 }
 let hint=''
 if(active&&c&&near&&lvl===0)hint=Math.abs(c.speed)>5?'Perlambat mobil':'Turun di sini'
 if(!c&&game.nearest())hint='Naik '+styles[game.nearest().type].name
 text('hint',hint)
 $('bearing').hidden=!target||game.result!==''||near
 if(target&&!near){
  const diff=turn(view,facing(p,target)),angle=cam.fov/360*Math.PI
  const v=Math.tan(clamp(diff,-1.55,1.55))/(Math.tan(angle)*cam.aspect)
  $('bearing').style.left=clamp(50+v*50,7,93)+'%'
  $('bearing').style.top=Math.abs(v)>1?'47%':'39%'
  text('diamond',v<-1?'◀':v>1?'▶':'◆')
  text('metres',Math.ceil(dist(p,target))+' m')
 }
 if(game.t-prevMap>.068||game.t<prevMap){drawMap(game);prevMap=game.t}
}
