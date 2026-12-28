import {button,translate,screen,progress,tutorial} from '../engine/ui/index.mjs'
import {equip,drink,weight} from '../systems/inventory/index.mjs'
import {learn,tree} from '../systems/character/index.mjs'
import {line} from '../systems/dialogue/index.mjs'
const dict={
 id:{walk:'Gerak',attack:'Serang',jump:'Lompat',sprint:'Lari',use:'Aksi',bag:'Tas',pause:'Jeda',resume:'Lanjut',save:'Simpan',load:'Muat',restart:'Ulang dari awal',choice:'Siapa penjaganya?',story:'Lentera kembali menyala. Pelabuhan menawarkan zirah. Penjaga hutan membawa jimat.',harbor:'Pelabuhan',forest:'Hutan',lighthouse:'Mercusuar',objective:'lentera',light:'Nyalakan lentera',go:'Temui penjaga',win:'Cahaya kembali',lost:'Pijar meredup',ok:'Tersimpan',fail:'Simpanan tidak tersedia',gear:'Pakai atau lepas',xp:'Poin keahlian',drink:'Minum ramuan',turn:'Seret untuk memutar kamera',seek:'Dekati kristal emas',saved:'Progres dimuat',ouch:'Terkena serangan',defeat:'Kabut menghilang',lang:'Bahasa',font:'Ukuran teks',contrast:'Kontras tinggi',volume:'Efek suara',subtitles:'Teks efek',sensitivity:'Sensitivitas',profile:'Grafis saat dibuka',bind:'Tombol aksi',key:'Tekan tombol',blade:'Pedang',ward:'Zirah',charm:'Jimat',focus:'Fokus',guard:'Tangkis',flare:'Bara',phase:'Pulau Semburat'},
 en:{walk:'Move',attack:'Attack',jump:'Jump',sprint:'Run',use:'Use',bag:'Bag',pause:'Pause',resume:'Resume',save:'Save',load:'Load',restart:'Restart',choice:'Who will stand watch?',story:'The lanterns burn again. The harbor offers armor. The forest keepers offer a charm.',harbor:'Harbor',forest:'Forest',lighthouse:'Lighthouse',objective:'lanterns',light:'Light lantern',go:'Meet the keeper',win:'Light restored',lost:'The light faded',ok:'Saved',fail:'Save unavailable',gear:'Equip or remove',xp:'Skill points',drink:'Use potion',turn:'Drag to orbit',seek:'Find a golden crystal',saved:'Progress loaded',ouch:'Hit',defeat:'Mist dispersed',lang:'Language',font:'Text size',contrast:'High contrast',volume:'Sound effects',subtitles:'Captions',sensitivity:'Sensitivity',profile:'Graphics on launch',bind:'Action key',key:'Press a key',blade:'Blade',ward:'Armor',charm:'Charm',focus:'Focus',guard:'Guard',flare:'Flare',phase:'Dawn Isle'}
}
export const el=id=>document.getElementById(id)
const set=(id,s)=>{if(el(id).textContent!==s)el(id).textContent=s}
export function ui(g,cfg,preferences,controls,command){
 const panels=screen(document.querySelector('main')),settings=preferences.data,p=g.state.player
 const t=k=>translate(dict,settings.language,k)
 const guide=tutorial([{id:'move',done:()=>g.state.time>4||g.state.quest.done.length,prompt:'seek'},{id:'view',done:()=>g.state.time>7||g.state.quest.done.length,prompt:'turn'}])
 const key=id=>controls.bindings[id]?.replace('Key','').replace('ShiftLeft','Shift')
 function labels(){
  document.querySelectorAll('[data-i18n]').forEach(b=>b.textContent=t(b.dataset.i18n))
  const bar=el('hints');bar.replaceChildren()
  for(const action of ['walk','jump','attack','use','bag']){
   const tag=document.createElement('span'),kbd=document.createElement('kbd')
   kbd.textContent=action==='walk'?['up','left','down','right'].map(key).join(''):key(action)
   tag.append(kbd,t(action));bar.appendChild(tag)
  }
 }
 function gear(){
  const box=el('gear');box.replaceChildren(t('gear')+' · '+weight(p.bag)+' / '+p.bag.capacity)
  function row(){const r=document.createElement('div');r.className='row';box.appendChild(r);return r}
  const r=row()
  for(const item of ['blade','ward','charm'])if(p.bag.stock[item])button((Object.values(p.bag.slots).includes(item)?'✓ ':'')+t(item),()=>{equip(p.bag,item);gear()},r)
  button(t('drink')+' × '+(p.bag.stock.tonic||0),()=>{drink(p);gear()},row()).disabled=p.hp===p.maxHp||!p.bag.stock.tonic
  row().textContent=t('xp')+' · '+p.points+' / XP '+p.xp+' / '+p.level*60
  const skills=row()
  for(const id in tree)button((p.skills.includes(id)?'✓ ':'')+t(id),()=>{learn(p,id);gear()},skills).disabled=p.points<1||p.skills.includes(id)||!!tree[id].need&&!p.skills.includes(tree[id].need)
 }
 function options(){
  const box=el('settings');box.replaceChildren()
  for(const [k,values] of Object.entries({lang:['id','en'],profile:['auto','low','medium','high'],font:[.85,1,1.25],volume:[0,.2,.4,.7,1],sensitivity:[.5,1,1.5,2],subtitles:[true,false],contrast:[true,false]})){
   const field=k==='lang'?'language':k
   const label=document.createElement('label'),input=document.createElement('select')
   for(const v of values)input.add(new Option(typeof v==='boolean'?(v?'✓':'—'):v,String(v)))
   input.value=String(settings[field])
   input.onchange=()=>{settings[field]=values[input.selectedIndex];preferences.apply();labels();command('settings');if(k==='lang')options()}
   label.append(t(k),input);box.append(label)
  }
  const label=document.createElement('label');label.append(t('bind'));box.append(label)
  const b=button(key('use'),()=>{
   b.textContent=t('key')
   window.addEventListener('keydown',e=>{
    e.preventDefault();e.stopImmediatePropagation()
    if(/^Key[A-Z]$/.test(e.code))controls.bind('use',e.code)
    b.textContent=key('use');preferences.apply();labels()
   },{once:true,capture:true})
  },label)
 }
 function show(mode){
  controls.reset();panels.show(mode)
  if(mode==='bag')gear()
  if(mode==='pause'){set('message','');options()}
  if(mode==='result'){
   const q=g.state.quest
   set('ending',t(q.branch?'win':'lost'))
   set('reward',line([{branch:'harbor',id:'Zirah pelabuhan · reputasi +3',en:'Harbor armor · reputation +3'},{branch:'forest',id:'Jimat hutan · reputasi +2',en:'Forest charm · reputation +2'},{id:'Coba ramuan di tas sebelum bertarung.',en:'Try a potion before the fight.'}],{quest:q,rep:g.state.rep,language:settings.language}))
  }
 }
 let timer=0
 function notice(k){
  if(['ouch','defeat'].includes(k)&&!settings.subtitles)return
  if(panels.state==='pause')set('message',t(k))
  else if(panels.state==='result')set('noSave',t(k))
  else{set('toast',t(k));timer=1.7}
 }
 const dots=g.targets.map(()=>el('dots').appendChild(document.createElement('i')))
 labels();set('title',cfg.title);document.title=cfg.title
 document.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>command(b.dataset.command))
 return {show,notice,get mode(){return panels.state},draw(dt,screenPoint,yaw){
  if((timer-=dt)<0)set('toast','')
  const q=g.state.quest,n=q.done.length,goal=g.next()
  set('phase',t('phase')+' · '+String(Math.floor(g.state.hour)).padStart(2,'0')+':'+String(Math.floor(g.state.hour*60)%60).padStart(2,'0'))
  set('objective',n===dots.length?t('go'):n+'/'+dots.length+' '+t('objective'))
  dots.forEach((d,i)=>d.classList.toggle('lit',i<n))
  set('vitals','LV '+p.level+'     ·     '+Math.ceil(p.hp)+' / '+p.maxHp+' HP')
  progress(el('hp'),p.hp,p.maxHp);progress(el('energy'),p.stamina,100)
  const close=g.near(),tip=guide(g.state)
  set('prompt',close?(navigator.maxTouchPoints?t('use'):key('use'))+' · '+t(close.id==='home'?'go':'light'):tip?t(tip):'')
  const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz),target=el('target')
  const off=Math.abs(screenPoint.x)>.86||screenPoint.z>1||screenPoint.y<-.67
  target.hidden=!!close
  target.style.top=(off?53:Math.max(22,(1-screenPoint.y)*50))+'%'
  const right=dx*Math.cos(yaw)-dz*Math.sin(yaw)>0
  target.style.left=(off?(right?89:11):(screenPoint.x+1)*50)+'%'
  target.textContent=(off?(right?'▶︎ ':'◀︎ '):'◆ ')+Math.round(d)+' m'
 }}
}
