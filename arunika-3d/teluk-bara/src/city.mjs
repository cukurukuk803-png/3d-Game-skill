import {T,tex,mesh,mat,group,cube,cyl,ball,geometry} from './art.mjs'
import {rng,TAU,lots,trees,roads,S,L} from './sim.mjs'
const rand=rng(458)
function panorama(scene){
 const sky=new T.Mesh(new T.SphereGeometry(800,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
  void main(){
   vec3 d=normalize(ray);float h=max(0.,d.y);
   float sun=length(d-normalize(vec3(.39,.19,-1.)));
   vec3 horizon=mix(vec3(1.,.52,.43),vec3(1.,.786,.488),exp(-sun*2.42));
   vec3 color=mix(horizon,vec3(.89,.354,.504),smoothstep(.0,.32,h));
   color=mix(color,vec3(.23,.225,.519),smoothstep(.19,.64,h));
   color=mix(color,vec3(.064,.107,.276),smoothstep(.56,.96,h));
   float cl=sin(d.x*11.+d.z*8.+d.y*70.)*.32+sin(d.x*19.+d.y*144.)*.35+sin(d.z*22.+d.y*215.)*.25+sin(d.x*35.+d.y*520.)*.15;
   color+=vec3(.13,.091,.056)*smoothstep(.36,.8,cl)*smoothstep(.02,.13,h)*(1.-smoothstep(.18,.47,h));
   color+=vec3(.15,.31,.20)*exp(-sun*6.1);
   float vis=1.-smoothstep(.091,.093,sun);
   color=mix(color,vec3(1.,.990,.797),vis);
   gl_FragColor=vec4(color,1.);
  }`
 }));sky.renderOrder=-5;scene.add(sky)
 const time={value:0}
 const sea=mesh(new T.PlaneGeometry(1300,1300),new T.ShaderMaterial({
  uniforms:{time},vertexShader:`varying vec3 p;
  void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 p;uniform float time;
  float hash(float n){return fract(sin(n*49.062)*8841.166);}
  void main(){vec3 d=normalize(p-cameraPosition);
  vec2 q=p.xz;float r=sin(q.x*.44+q.y*1.61+time)+.35*sin(q.x*2.+q.y*6.+time)+sin(q.x*1.23+q.y*.55-time);
  float wav=hash(floor((q.x*.43-q.y+r*.23)*3.));
  float k=length(d.xz-vec2(.365,-.931));
  vec3 c=mix(vec3(.066,.25,.38),vec3(.635,.421,.62),smoothstep(-.09,0.,d.y));
  c+=vec3(.36,.27,.27)*smoothstep(.85,1.,wav)*.52;
  c+=vec3(.7,.34,.14)*exp(-k*4.);
  c+=vec3(.93,.79,.42)*step(.73,wav)*exp(-k*9.);
  gl_FragColor=vec4(c,1.);}`
 }),scene,0,-.7,0);sea.rotation.x=-Math.PI/2
 return (p,t)=>{sky.position.copy(p);time.value=t}
}
function facade(i){
 const wall=['#d3aea0','#d2b590','#8b839a','#c3908e','#8c95ac','#e6c09b','#958daa','#bb8a8c'][i]
 const glass=['#473554','#4c4166','#283759','#3e395a','#40375b','#5a4560','#434065','#3a344d'][i]
 const map=tex(512,1024,(c,w,h)=>{
  c.fillStyle=wall;c.fillRect(0,0,w,h)
  const cols=i%2===0?8:6,rows=i<2?6:i<5?12:22,dx=w/cols,dy=h/rows
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   const x=k*dx,y=j*dy,lit=rand()<.27,pad=i%3===0?1:dx*.088
   c.fillStyle='rgba(52,28,59,.45)';c.fillRect(x,y,w/cols,dy*.19)
   c.fillStyle=lit?['#ffc876','#f68373','#ffe3a5','#f9bd97'][Math.floor(rand()*4)]:glass
   c.fillRect(x+pad,y+dy*.074,dx-pad*2,dy*.75)
   c.fillStyle=lit?'rgba(66,31,39,.36)':'rgba(224,171,166,.13)'
   c.fillRect(x+pad,y+dy*.08,dx*.33,dy*.75)
   c.fillStyle='rgba(18,18,52,.38)';c.fillRect(x+dx*.5,y+dy*.075,2,dy*.749)
   if(lit){c.fillStyle='#ffedd1';c.fillRect(x+pad,y+dy*.155,dx*.72,dy*.06)}
   c.fillStyle=wall;c.fillRect(x,y+dy*.845,dx,dy*.135)
   if(i%2===1){c.fillStyle='rgba(46,22,50,.4)';c.fillRect(x,y+dy*.59,dx,dy*.05);c.fillRect(x,y+dy*.79,dx,dy*.04)}
  }
  const tint=c.createLinearGradient(0,0,0,h)
  tint.addColorStop(0,'rgba(255,193,154,.16)');tint.addColorStop(1,'rgba(50,20,66,.63)')
  c.fillStyle=tint;c.fillRect(0,0,w,h)
 })
 return new T.MeshBasicMaterial({map})
}
function storefront(name,color){
 return new T.MeshBasicMaterial({map:tex(512,128,(c,w,h)=>{
  c.fillStyle='#241832';c.fillRect(0,0,w,h);c.textAlign='center'
  c.fillStyle=color;c.shadowBlur=12;c.shadowColor=color;c.font='italic 62px Anton, sans-serif'
  c.fillText(name,w*.5,87,w*.9);c.fillRect(8,116,w-16,3)
 })})
}
function palm(){
 const vert=[],idx=[],colors=[]
 function tri(a,b,c,tint){
  const i=vert.length/3;vert.push(...a,...b,...c);idx.push(i,i+1,i+2)
  const color=new T.Color(tint);for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
 }
 const leaves=[0x19283c,0x1c3540,0x274342,0x503b42,0x263744]
 for(let i=0;i<15;i++){
  const a=i*2.3999,dx=Math.cos(a),dz=Math.sin(a),reach=2.7+rand()*1.4,high=i<5?2.4:i<10?1.5:.61
  const drop=i<5?1.12:i<10?1.86:2.47
  function v(f,w=0){const d=reach*f;return [dx*d+dz*w,high*Math.sin(f*2.15)-drop*f*f-Math.abs(w)*.58,dz*d-dx*w]}
  const col=leaves[i%5]
  for(let j=0;j<11;j++){
   const t=j/11,n=(j+1)/11,w=.55*Math.sin(Math.PI*(t*.85+.08))*(.75+rand()*.4)
   const base=v(t),next=v(n)
   for(const s of [-1,1]){
    const peak=v(Math.min(1,n+.145),w*s)
    tri(base,next,peak,col);tri(base,v(t+.075,w*s*.7),peak,col)
   }
  }
 }
 const g=geometry(vert,idx);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g
}
function litWindows(){
 return new T.MeshBasicMaterial({map:tex(512,128,(c,w,h)=>{
  const gl=c.createLinearGradient(0,0,0,128)
  for(const [p,v] of [[0,'#1e223a'],[.35,'#694d61'],[.65,'#ce806e'],[.67,'#55415d'],[1,'#211e35']])gl.addColorStop(p,v)
  c.fillStyle=gl;c.fillRect(0,0,w,h)
  c.fillStyle='#ffc081';c.fillRect(0,10,w,4);c.fillRect(0,114,w,2)
  for(let x=0;x<512;x+=64){
   c.fillStyle='#231f36';c.fillRect(x,0,6,h);c.fillRect(x,23,64,4)
   c.fillStyle='#ffdbb8';c.fillRect(x+12,18,37,2)
   c.fillStyle='#21192c9c';c.fillRect(x+18,76,27,36)
   c.fillStyle='#f8c8af22';c.beginPath();c.moveTo(x+17,5);c.lineTo(x+36,5);c.lineTo(x+8,114);c.lineTo(x,114);c.fill()
  }
 })})
}
function distantWindows(){
 const seed=rng(885)
 return new T.MeshBasicMaterial({fog:false,map:tex(128,256,(c,w,h)=>{
  c.fillStyle='#fff7ed';c.fillRect(0,0,w,h)
  for(let y=3;y<256;y+=16)for(let x=3;x<128;x+=16){
   c.fillStyle=seed()>.13?'#51406744':'#fffffb';c.fillRect(x,y,12,10)
  }
  c.fillStyle='#35164b33';c.fillRect(0,0,16,256)
 })})
}
export function town(scene,asphalt,low){
 scene.fog=new T.FogExp2(0xe78f88,.0066)
 const sky=panorama(scene),batches=new Map(),dummy=new T.Object3D()
 const soft=new T.MeshLambertMaterial(),flat=new T.MeshBasicMaterial()
 const stamp=(g,m,color,x,y,z,w,h,d,yaw=0,bank=0,cast=true)=>{
  const key=g.id+'-'+m.id+'-'+cast
  if(!batches.has(key))batches.set(key,{g,m,cast,items:[]})
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,bank,'YXZ');dummy.updateMatrix()
  batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)])
 }
 const box=(x,y,z,w,h,d,color,m=soft,yaw=0,cast=true)=>stamp(cube,m,color,x,y,z,w,h,d,yaw,0,cast)
 const line=(x,y,z,w,h,d,color)=>box(x,y,z,w,h,d,color,flat,0,false)
 const pole=(x,y,z,r,h,color)=>stamp(cyl,soft,color,x,y,z,r,h,r,0,0,false)
 box(0,-.68,0,L*2+25,1.25,L*2+25,0x413849)
 const tex=asphalt;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(38,38);tex.anisotropy=4
 const groundMat=new T.MeshLambertMaterial({map:tex,color:0x837489})
 const ground=mesh(new T.PlaneGeometry(L*2+25,L*2+25),groundMat,scene,0,0,0);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true
 box(L+31,-.32,0,37,.44,L*2+25,0xf6b680)
 box(L+13.7,-.04,0,5.8,.135,L*2+25,0xb58987)
 const curb=0xc0999a
 for(const s of [-1,1]){
  box(0,.18,s*(L+10.74),L*2+34,.53,.38,curb)
  box(0,.67,s*(L+10.74),L*2+34,.15,.19,0x54445c)
  for(let x=-L-10;x<=L+14;x+=7)box(x,.34,s*(L+10.74),.19,.74,.23,0x4b4456)
 }
 box(-L-10.48,.34,0,.66,.77,L*2+24,0x8e7180)
 box(L+15.86,.17,0,.51,.42,L*2+25,curb)
 for(const x of roads)for(let i=-3;i<3;i++){
  const z=i*S+S/2
  for(const s of [-1,1]){
   line(x+s*.194,.014,z,.113,.01,S-21,0xf6af55);line(z,.014,x+s*.194,S-21,.01,.113,0xf6af55)
   line(x+s*9.32,.013,z,.143,.01,S-20,0xdabfbd);line(z,.013,x+s*9.32,S-20,.01,.143,0xdabfbd)
   for(let n=-21;n<=21;n+=7){
    line(x+s*5,.014,z+n,.115,.01,3.23,0xd4bbc4);line(z+n,.014,x+s*5,3.23,.01,.115,0xd4bbc4)
   }
   for(let n=-8;n<=8;n+=2){
    line(x+n,.014,z+s*26.7,.92,.01,2.22,0xd4bdc1);line(z+s*26.7,.014,x+n,2.22,.01,.92,0xd4bdc1)
   }
  }
 }
 const shop=litWindows(),windows=Array.from({length:8},(_,i)=>facade(i))
 const pink=0xff587b,cyan=0x41ecea,gold=0xffb445,neon=[pink,cyan,gold,0xb697ff]
 const names=['HOTEL LUMA','BARA MOTOR','KOPI OMBAK','KILAT 24','PASAR MALAM','SOTO SENJA','TIRTA BANK','VOLT GARAGE','KARANG','SELATAN','KEDAI MIRA','LAUT CLUB']
 const logos=names.map((n,i)=>storefront(n,['#ff94c6','#8cffff','#ffca72'][i%3]))
 const wallPalette=[0xedc1a3,0xa78186,0x608597,0xc3877c,0x707297,0xffce96]
 const leaf=palm(),frond=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const palmAt=(x,z,h)=>{
  const bend=(rand()-.5)*1.25
  stamp(cyl,soft,0x533844,x+bend/2,h*.5,z,.213,h,.213,0,-bend/h)
  stamp(leaf,frond,0xffffff,x+bend,h,z,h/9,h/9,h/9,rand()*6,0,false)
  pole(x+bend,h-.29,z,.332,.8,0x443344)
 }
 const lamp=(x,z,side)=>{
  pole(x,3.23,z,.075,6.46,0x2d2b43);pole(x,.4,z,.17,.8,0x343548)
  box(x+side*.904,6.48,z,2.02,.101,.106,0x373040)
  line(x+side*1.68,6.39,z,.985,.132,.314,0xffddae)
 }
 for(const t of trees)palmAt(t.x,t.z,7.6+rand()*4)
 for(const l of lots){
  const {x,z,height:h,i,j}=l
  box(x,.002,z,55.5,.031,55.5,0xba9594,soft,0,false)
  for(const s of [-1,1]){
   line(x+s*27.66,.051,z,.22,.087,55.3,0xe3c4ad)
   line(x,.052,z+s*27.66,55.34,.087,.22,0xe3c4ad)
   if(!(i===2&&s===1))palmAt(x+s*26,z-16,6+rand()*5)
   lamp(x+s*26.5,z+16,s)
  }
  if(l.green){
   box(x,.012,z,46,.031,45,0x477469)
   box(x,.43,z,17,.81,17,0xcc9f9f)
   box(x,.866,z,16,.04,16,0x50b9c3,flat)
   for(let n=0;n<9;n++)palmAt(x+Math.sin(n*1.73)*18,z+Math.cos(n*1.73)*19,6+rand()*4)
   for(let k=0;k<3;k++){
    const geo=new T.TorusGeometry(3,.146,6,36)
    const ring=mesh(geo,mat(neon[k],true),scene,x,4.21,z)
    ring.rotation.y=k*1.02;ring.rotation.x=.32
   }
   continue
  }
  const paint=wallPalette[Math.floor(rand()*6)],accent=neon[Math.floor(rand()*4)]
  // Shared podium with recessed shopfronts. Setbacks produce room between towers.
  box(x,2.29,z,47.9,4.6,47.9,paint)
  box(x,4.45,z,48.64,.64,48.64,paint);line(x,4.33,z,48.74,.119,48.74,accent)
  for(const sign of [-1,1])for(const k of [-15,0,15]){
   box(x+23.99*sign,1.654,z+k,.071,3.104,13.94,0xffffff,shop)
   box(x+k,1.654,z+23.99*sign,13.94,3.104,.071,0xffffff,shop)
   line(x+24.03*sign,1.524,z+k,.061,3.16,.116,0xfdb795)
   line(x+k,1.524,z+24.03*sign,.116,3.16,.061,0xfdb795)
  }
  for(let s=0;s<4;s++){
   const yaw=s*Math.PI/2,xx=x+Math.sin(yaw)*24.15,zz=z+Math.cos(yaw)*24.15
   const idx=(i===2&&j===2&&s===1)?0:Math.floor(rand()*logos.length)
   box(xx,3.26,zz,10.95,2.082,.22,0xffffff,logos[idx],yaw,false)
  }
  const split=rand()>.37
  for(let n=0;n<(split?4:1);n++){
   const xx=split?x+(n%2?11.7:-11.7):x,zz=split?z+(n>1?11.7:-11.7):z
   const w=split?16+rand()*6:33+rand()*11,d=split?16+rand()*6:30+rand()*12
   let y=Math.max(3,h*(.61+rand()*.82))
   if(i===2&&j>=0)y=6+rand()*8
   const kind=(y<12?0:y<27?2:5)+Math.floor(rand()*2)
   box(xx,4.68+y/2,zz,w,y,d,0xffffff,windows[kind])
   box(xx,y+4.84,zz,w+.54,.552,d+.54,paint)
   if(rand()>.44)line(xx,y+4.64,zz,w+.65,.187,d+.65,accent)
   box(xx,y+5.56,zz,w*.44,1.53,d*.36,0x715b73)
   for(const side of [-1,1])box(xx+side*w*.495,y/2+4.6,zz,.73,y,.69,paint)
   if(y>19){
    pole(xx,y+8,zz,.08,7,0x453649);line(xx,y+11.5,zz,.22,.22,.22,0xff4b65)
    line(xx+w*.51,5+y*.5,zz+d*.39,.26,y,.242,accent)
   }else for(let v=3;v<y-.5;v+=3)box(xx,4.42+v,zz,w+.44,.177,d+.45,paint)
  }
 }
 // Marina, striped beach shelters and cranes along the north quay.
 for(let z=-L;z<L;z+=14){
  const x=L+25+rand()*12,m=mat(neon[Math.floor(rand()*3)])
  pole(x,.99,z,.058,2.13,0x654557)
  stamp(new T.ConeGeometry(1.68,.72,9),m,0xffffff,x,2.121,z,1,1,1,0,0,false)
  box(x+1,.09,z+2,.91,.139,2.12,0xf0e4ca)
 }
 for(let i=-3;i<=0;i++){
  const x=i*S+34,z=-L-14
  box(x,7,z,1.19,14,1.22,0x884858)
  box(x,14,z,27,.96,1.05,0xe78b52)
  stamp(cube,soft,0xbc634c,x,15,z,14,.48,.52,0,.57)
  pole(x+10,10,z,.04,8,0x182036);box(x+10,6,z,4,2.22,2.35,0xb6464b)
  for(const s of [-1,1])box(x+s*5,1.34,-L-8.5,8,2.68,4.55,s===1?0xb3524e:0x276585)
 }
 // Distant skyline silhouettes across the bay.
 const skyline=distantWindows()
 for(let i=0;i<154;i++){
  const a=TAU*i/154,r=516+rand()*108,y=13+rand()**2*52
  if(Math.cos(a)<-.43&&Math.sin(a)>.2)continue
  const shade=new T.Color(0xa45a7c).lerp(new T.Color(0xe99b92),rand()*.79)
  const x=r*Math.sin(a),z=r*Math.cos(a),w=10+rand()*14,d=12+rand()*11
  box(x,y/2-1,z,w,y,d,shade,skyline,0,false)
  if(i%3)box(x,y,z,.6*w,6,.61*d,shade,skyline,0,false)
 }
 const near=[]
 for(const {g,m,items,cast} of batches.values()){
  const set=new T.InstancedMesh(g,m,items.length)
  set.castShadow=cast&&!low;set.receiveShadow=true;scene.add(set)
  if(m===skyline||items.length<6){
   items.forEach(([matrix,color],i)=>{set.setMatrixAt(i,matrix);set.setColorAt(i,color)})
  }else{
   set.frustumCulled=false
   set.setColorAt(0,items[0][1])
   near.push({set,items,range:g===leaf?(low?140:205):(low?187:262)})
  }
 }
 let lastX=1e5,lastZ=1e5
 return (p,t)=>{
  sky(p,t)
  if((p.x-lastX)**2+(p.z-lastZ)**2<81)return
  lastX=p.x;lastZ=p.z
  for(const {set,items,range} of near){
   let n=0
   for(const [matrix,color] of items){
    const a=matrix.elements
    if(Math.abs(a[0])+Math.abs(a[10])<150&&(a[12]-p.x)**2+(a[14]-p.z)**2>range*range)continue
    set.setMatrixAt(n,matrix);set.setColorAt(n++,color)
   }
   set.count=n;set.instanceMatrix.needsUpdate=true;set.instanceColor.needsUpdate=true
  }
 }
}
