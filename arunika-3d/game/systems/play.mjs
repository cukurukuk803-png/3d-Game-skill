// A* empat arah, grid kecil. isOpen juga menentukan batas grid.
export function route(start,goal,isOpen,limit=4096){
 const key=([x,y])=>x+','+y,h=([x,y])=>Math.abs(x-goal[0])+Math.abs(y-goal[1])
 if(!isOpen(...start)||!isOpen(...goal))return []
 const open=[{p:start,g:0,f:h(start)}],best=new Map([[key(start),0]])
 while(open.length&&limit-->0){
  open.sort((a,b)=>b.f-a.f)
  let n=open.pop()
  if(n.g>best.get(key(n.p)))continue
  if(!h(n.p)){const path=[];for(;n;n=n.parent)path.unshift(n.p);return path}
  for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const p=[n.p[0]+dx,n.p[1]+dy],g=n.g+1
   if(!isOpen(...p)||g>=(best.get(key(p))??Infinity))continue
   best.set(key(p),g);open.push({p,g,f:g+h(p),parent:n})
  }
 }
 return []
}
export function brain(patrol,{range=9,forget=2}={}){
 let index=0,memory=0,last=null
 return (dt,self,target,visible)=>{
  const dist=p=>Math.hypot(p.x-self.x,p.z-self.z)
  if(visible&&dist(target)<=range){memory=forget;last={x:target.x,z:target.z};return {state:'chase',goal:last}}
  memory-=dt
  if(memory>0&&last)return {state:'search',goal:last}
  if(!patrol.length)return {state:'idle',goal:self}
  if(dist(patrol[index])<.4)index=(index+1)%patrol.length
  return {state:'patrol',goal:patrol[index]}
 }
}
export function inventory(capacity=8){
 const bag=new Map()
 return {bag,change(id,n){
   const x=(bag.get(id)||0)+n
   if(!Number.isInteger(x)||x<0||(!bag.has(id)&&x>0&&bag.size>=capacity))return false
   if(x)bag.set(id,x);else bag.delete(id);return true
 }}
}
export function vitals(max=100,invuln=.4){
 let hp=max,lock=0
 return {get hp(){return hp},hit(n){if(lock>0||hp===0||n<=0)return false;hp=Math.max(0,hp-n);lock=invuln;return true},
 tick(dt){lock=Math.max(0,lock-dt)},heal(n){hp=Math.min(max,hp+Math.max(0,n))}}
}
export function checkpoint(name,version=1){
 const key='arunika/'+name
 return {save(data){try{localStorage.setItem(key,JSON.stringify({version,data}));return true}catch{return false}},
 load(fallback){try{const s=JSON.parse(localStorage.getItem(key));if(s?.version===version)return s.data}catch{}return fallback},
 clear(){try{localStorage.removeItem(key)}catch{}}}
}
// Baris dialog dapat menentukan syarat dan perubahan flag tanpa eval.
export function dialogue(nodes,flags={}){
 let id='start'
 function read(){
   if(id==null)return null
   const n=nodes[id];if(!n)throw Error('Invalid node '+id)
   return {...n,options:(n.options||[]).filter(x=>!x.need||flags[x.need])}
 }
 return {read,flags,choose(i){const opt=read()?.options[i];if(!opt)return false
  if(opt.set)flags[opt.set]=true;id=opt.next;return true}}
}
export function barks(lines,delay=24){
 let time=-Infinity
 const used=new Set()
 return (event,now,busy=false)=>{
  if(now-time<delay||busy)return
  const item=lines.find(x=>x.event===event&&!used.has(x.id))
  if(item){time=now;used.add(item.id);return item.text}
 }
}
