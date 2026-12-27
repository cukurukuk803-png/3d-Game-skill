import {EffectComposer} from '../../vendor/EffectComposer.mjs'
import {RenderPass} from '../../vendor/RenderPass.mjs'
import {UnrealBloomPass} from '../../vendor/UnrealBloomPass.mjs'
import {OutputPass} from '../../vendor/OutputPass.mjs'
import {Vector2} from '../../vendor/three.mjs'
export function bloom(renderer,scene,camera,strength=.35){
 const c=new EffectComposer(renderer)
 c.addPass(new RenderPass(scene,camera));c.addPass(new UnrealBloomPass(renderer.getSize(new Vector2()),strength,.5,1))
 c.addPass(new OutputPass());return c
}
