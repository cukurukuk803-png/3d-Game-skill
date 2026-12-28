import {EffectComposer} from '../../vendor/EffectComposer.mjs'
import {RenderPass} from '../../vendor/RenderPass.mjs'
import {UnrealBloomPass} from '../../vendor/UnrealBloomPass.mjs'
import {OutputPass} from '../../vendor/OutputPass.mjs'
import {Vector2} from '../../vendor/three.mjs'
export function pipeline(renderer,scene,camera,{bloom=0,extra=[]}={}){
 const chain=new EffectComposer(renderer)
 chain.addPass(new RenderPass(scene,camera))
 if(bloom>0)chain.addPass(new UnrealBloomPass(renderer.getSize(new Vector2()),bloom,.38,.9))
 for(const pass of extra)chain.addPass(pass)
 chain.addPass(new OutputPass())
 return {render:dt=>chain.render(dt),resize:(w,h)=>{chain.setPixelRatio(renderer.getPixelRatio());chain.setSize(w,h)},
  dispose(){for(const pass of chain.passes)pass.dispose?.();chain.dispose()}}
}
