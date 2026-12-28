export function settings(key,storage){
 const init={language:'id',subtitles:true,contrast:false,reducedMotion:false,invertY:false,music:1,effects:1,voice:1,font:1,sensitivity:1,volume:.4,profile:'auto',bindings:{}}
 let data
 try{data=JSON.parse(storage.getItem(key))}catch{}
 if(data){
  for(const k of ['subtitles','contrast','reducedMotion','invertY'])if(typeof data[k]==='boolean')init[k]=data[k]
  for(const [k,a,b] of [['font',.8,1.6],['volume',0,1],['music',0,1],['effects',0,1],['voice',0,1],['sensitivity',.2,3]])if(Number.isFinite(data[k]))init[k]=Math.min(b,Math.max(a,data[k]))
  if(['id','en'].includes(data.language))init.language=data.language
  if(['auto','low','medium','high'].includes(data.profile))init.profile=data.profile
  if(data.bindings&&typeof data.bindings==='object')init.bindings=data.bindings
 }
 return {data:init,apply(){
  document.documentElement.style.fontSize=16*init.font+'px';document.documentElement.lang=init.language
  document.body.classList.toggle('contrast',init.contrast)
  try{storage.setItem(key,JSON.stringify(init));return true}catch{return false}
 }}
}
export function translate(dict,lang,key){
 return dict[lang]?.[key]??dict.id?.[key]??key
}
export function screen(root,first='loading'){
 let mode=first
 return {get state(){return mode},show(name){
  const panels=[...root.querySelectorAll('[data-panel]')]
  if(!panels.some(p=>p.dataset.panel===name))throw Error('Panel '+name)
  panels.forEach(p=>p.hidden=p.dataset.panel!==name)
  mode=name;root.dataset.mode=name
 }}
}
export function tutorial(steps,completed=[]){
 return state=>{
  for(const row of steps){
   if(completed.includes(row.id))continue
   if(!row.done(state))return row.prompt
   completed.push(row.id)
  }
  return ''
 }
}
export function button(text,fn,parent){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.appendChild(b);return b
}
export function progress(el,done,total){el.max=Math.max(1,total);el.value=Math.min(total,done)}
