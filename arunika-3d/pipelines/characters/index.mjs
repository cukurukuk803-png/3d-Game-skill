import {retargetClip} from '../../vendor/SkeletonUtils.mjs'
import {CCDIKSolver} from '../../vendor/CCDIKSolver.mjs'
function semantic(name){
 let s=name.toLowerCase().replace(/^mixamorig[:_]?/,'').replace(/_0*\d+$/,'')
 const side=/^(left|l[_.])|[_.]l$/.test(s)?'left':/^(right|r[_.])|[_.]r$/.test(s)?'right':''
 s=s.replace(/^(left|right|[lr][_.])|[_.][lr]$/g,'').replace(/[-_. ]/g,'')
 return side+({pelvis:'hips',lowerbody:'hips',upleg:'upperleg',thigh:'upperleg',leg:'lowerleg',calf:'lowerleg',arm:'upperarm',forearm:'lowerarm',toebase:'toes',spine1:'chest'}[s]||s)
}
export function rigMap(target,source,overrides={}){
 const byName=new Map(),names={},unmapped=[]
 for(const bone of source.skeleton.bones){
  const id=semantic(bone.name)
  byName.set(id,byName.has(id)?null:bone.name)
 }
 for(const bone of target.skeleton.bones){
  const label=overrides[bone.name]||byName.get(semantic(bone.name))
  if(label&&source.skeleton.bones.some(b=>b.name===label))names[bone.name]=label
  else unmapped.push(bone.name)
 }
 return {names,unmapped}
}
export function transfer(target,source,clip,overrides={},fps=30){
 const map=rigMap(target,source,overrides)
 const hip=target.skeleton.bones.find(b=>semantic(b.name)==='hips')
 if(!hip||!map.names[hip.name]||Object.keys(map.names).length<3||clip.duration*fps<2)throw Error('Periksa hips, nama sendi dan durasi klip')
 const result=retargetClip(target,source,clip,{names:map.names,hip:map.names[hip.name],fps,useFirstFramePosition:true})
 return {...map,clip:result}
}
export function inverseKinematics(mesh,chains){
 const bones=mesh.skeleton.bones
 const index=name=>{const i=bones.findIndex(b=>b.name===name);if(i<0)throw Error('Joint '+name);return i}
 const solver=new CCDIKSolver(mesh,chains.map(c=>({target:index(c.target),effector:index(c.effector),iteration:c.iterations||5,links:c.links.map(n=>({index:index(n)}))})))
 return ()=>{mesh.updateMatrixWorld(true);solver.update()}
}
export function wardrobe(root,choices,selected){
 const nodes=choices.map(key=>root.getObjectByName(key))
 if(nodes.some(n=>!n)||!choices.includes(selected))return false
 nodes.forEach((o,i)=>o.visible=choices[i]===selected);return true
}
