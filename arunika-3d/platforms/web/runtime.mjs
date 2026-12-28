export const profiles={
 low:{ratio:1,shadow:false,radius:1,mb:64},
 medium:{ratio:1.35,shadow:false,radius:2,mb:128},
 high:{ratio:1.75,shadow:true,radius:3,mb:256}
}
export function platform(){
 const ua=navigator.userAgent
 return {os:/Android/.test(ua)?'android':/iPhone|iPad/.test(ua)?'ios':'desktop',touch:navigator.maxTouchPoints>0,
  native:!!globalThis.Capacitor?.isNativePlatform?.(),save:(k,v)=>localStorage.setItem(k,v),load:k=>localStorage.getItem(k)}
}
export function quality(renderer,choice='auto'){
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const mode=Object.hasOwn(profiles,choice)?choice:software||navigator.deviceMemory<=3?'low':platform().touch?'medium':'high'
 const cfg=profiles[mode]
 let ratio=Math.min(devicePixelRatio,cfg.ratio),avg=1/60,n=0
 function resize(){renderer.setPixelRatio(Math.min(ratio,Math.sqrt((mode==='low'?610000:2300000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
 renderer.shadowMap.enabled=cfg.shadow;resize()
 return {mode,...cfg,resize,sample(dt){
  if(dt<=0||document.hidden)return
  avg+=.065*(Math.min(.2,dt)-avg)
  if(++n<90)return
  n=0
  const next=Math.min(cfg.ratio,devicePixelRatio,Math.max(.6,ratio+(avg>.032?-.14:avg<.019?.08:0)))
  if(Math.abs(next-ratio)>.01){ratio=next;resize()}
 }}
}
export function assetBudget(cap){
 const refs=new Map();let bytes=0
 return {get bytes(){return bytes},acquire(id,cost,factory){
  let record=refs.get(id)
  if(!record){
   if(!Number.isFinite(cost)||cost<0||bytes+cost>cap)throw Error('Anggaran aset habis')
   record={count:0,cost,resource:factory()};refs.set(id,record);bytes+=cost
  }
  record.count++;return record.resource
 },release(id){
  const record=refs.get(id)
  if(record&&!--record.count){record.resource.dispose?.();refs.delete(id);bytes-=record.cost}
 }}
}
