import {motor} from '../../game/systems/motion.mjs'
export {fixedStep,gravity} from '../../game/systems/motion.mjs'
// A platform only becomes ground during a downward crossing from above.
export function controller(ground,options,platforms=[]){
 let body
 function floor(x,z){
  let y=ground(x,z)
  for(const [px,pz,h] of platforms){
   if(Math.abs(x-px)<=1.65&&Math.abs(z-pz)<=1.65&&body&&body.p.y>=h-.04)y=Math.max(h,y)
  }
  return y
 }
 body=motor(floor,options)
 return {p:body.p,step(dt,input){
  if(input.jump)body.leap()
  return body.step(dt,input)
 }}
}
