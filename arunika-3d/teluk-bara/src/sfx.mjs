// Procedural vehicle engine, brake friction, impact and patrol siren. No soundtrack.
export function effects(){
 let ac,master,voices=[],enabled=false,noise
 function start(){
  ac=new AudioContext()
  master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=450;f.connect(master)
  const data=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  const a=data.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  noise=data
  for(let i=0;i<4;i++){
   const osc=ac.createOscillator(),gain=ac.createGain()
   osc.type=['sawtooth','triangle','sine','sine'][i]
   gain.gain.value=0;osc.connect(gain);gain.connect(i<2?f:master);osc.start();voices.push({osc,gain})
  }
 }
 function burst(level,hz,time){
  if(!enabled)return
  const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter()
  src.buffer=noise;filter.type='lowpass';filter.frequency.value=hz;src.connect(filter);filter.connect(g);g.connect(master)
  g.gain.setValueAtTime(level,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+time);src.start();src.stop(ac.currentTime+time)
 }
 return {
  toggle(){if(!ac)start();ac.resume();enabled=!enabled;master.gain.setTargetAtTime(enabled?.57:0,ac.currentTime,.033);return enabled},
  play(action){
   if(!enabled)return
   if(action==='bump')burst(1.8,620,.38)
   if(action==='enter'||action==='exit')burst(.94,380,.27)
   if(action==='take')burst(.48,3400,.19)
   if(action==='horn'){
    const {osc,gain}=voices[3];osc.frequency.value=320;gain.gain.setValueAtTime(.19,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.41)
   }
  },
  update(game,run){
   if(!enabled)return
   const car=game.ride,speed=Math.abs(car?.speed||0),freq=32+speed*1.46+(speed%12)*3.21
   const set=(i,hz,volume)=>{voices[i].osc.frequency.setTargetAtTime(hz,ac.currentTime,.048);voices[i].gain.gain.setTargetAtTime(run?volume:0,ac.currentTime,.066)}
   set(0,freq,car?.055+speed*.0023:0);set(1,freq*2.08,car?.09:0);set(2,770+Math.sin(game.t*5)*232,game.alert?.091:0)
   if(run&&car?.brake&&speed>8&&Math.random()<.18)burst(.092,3900,.21)
  }
 }
}
