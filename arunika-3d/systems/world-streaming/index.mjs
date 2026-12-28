// Bounded concurrent loading. The world journal is independent of the scene graph.
export function stream({size=24,radius=2,concurrency=2,load,attach,detach,dispose,budget=96*1024**2,
 journal=new Map(),snapshot=()=>undefined,onError=console.warn}){
 if(!(size>0&&Number.isInteger(radius)&&radius>=0&&Number.isInteger(concurrency)&&concurrency>0))throw RangeError('invalid streaming limits')
 const live=new Map(),jobs=new Map(),failed=new Set()
 let desired=new Map(),queue=[],last='',used=0,closed=false
 function retire(k){
  const tile=live.get(k),save=snapshot(tile)
  if(save!==undefined)journal.set(k,save)
  detach(tile);dispose(tile);live.delete(k);used-=tile.bytes||0
 }
 function pump(){
  while(!closed&&queue.length&&jobs.size<concurrency){
   const a=queue.shift(),k=a.key
   if(live.has(k)||jobs.has(k)||!desired.has(k)||failed.has(k))continue
   const abort=new AbortController();jobs.set(k,abort)
   Promise.resolve().then(()=>load(a,journal.get(k),abort.signal)).then(tile=>{
    if(closed||!desired.has(k)||abort.signal.aborted){dispose(tile);return}
    const bytes=tile.bytes||0
    if(bytes>budget){dispose(tile);failed.add(k);onError(Error('Chunk exceeds budget '+k));return}
    const far=[...live.keys()].sort((m,n)=>desired.get(n).d-desired.get(m).d)
    for(const f of far){
     if(used+bytes<=budget||desired.get(f).d<=desired.get(k).d)break
     retire(f)
    }
    if(used+bytes>budget){dispose(tile);failed.add(k);return}
    try{attach(tile)}catch(e){dispose(tile);throw e}
    live.set(k,tile);used+=bytes
   }).catch(e=>{if(!abort.signal.aborted){failed.add(k);onError(e)}}).finally(()=>{
    jobs.delete(k)
    if(!closed&&desired.has(k)&&abort.signal.aborted)queue.unshift(desired.get(k))
    pump()
   })
  }
 }
 function center(x,z){
  if(closed)return
  const i=Math.floor(x/size),j=Math.floor(z/size),key=i+','+j
  if(last===key)return
  last=key;desired=new Map();failed.clear()
  for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
   const key=(i+u)+','+(j+v)
   desired.set(key,{key,i:i+u,j:j+v,size,d:u*u+v*v})
  }
  for(const [k,a] of jobs)if(!desired.has(k))a.abort()
  for(const k of live.keys())if(!desired.has(k))retire(k)
  queue=[...desired.values()].sort((a,b)=>a.d-b.d);pump()
 }
 return {center,live,journal,get stats(){return {active:live.size,pending:jobs.size+queue.length,failed:failed.size,bytes:used}},
  retry(){last=''},
  dispose(){closed=true;queue=[];for(const a of jobs.values())a.abort();for(const k of live.keys())retire(k)}}
}
