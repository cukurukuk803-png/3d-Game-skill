import * as T from '../../vendor/three.mjs'
import {HDRLoader} from '../../vendor/HDRLoader.mjs'
export const looks={
 senja:{key:0xffd49c,sky:0xffe8d2,ground:0x735754,mist:0xf2c79f,density:.024,sun:3.1,fill:1,ibl:.35,ev:.93},
 kabut:{key:0xffefd5,sky:0xbad8ff,ground:0x577667,mist:0xc1d1d0,density:.052,sun:1.6,fill:1.5,ibl:.52,ev:1},
 bulan:{key:0xa9cdff,sky:0x7fafe7,ground:0x362348,mist:0x314560,density:.033,sun:1.55,fill:.64,ibl:.13,ev:.62},
 netral:{key:0xfffafa,sky:0xdbeaff,ground:0x726957,mist:0xe1e9ed,density:.008,sun:2.2,fill:1.2,ibl:.46,ev:1}
}
export function lighting(scene,renderer,preset='senja',size=1024){
 const sun=new T.DirectionalLight(),fill=new T.HemisphereLight()
 scene.add(sun,sun.target,fill)
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=!!size;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.position.set(13,10,-16);sun.castShadow=!!size
 Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.2,far:65})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(size||1,size||1)
 sun.shadow.bias=-.00025;sun.shadow.normalBias=.018
 function grade(k){
  const p=typeof k==='string'?looks[k]:k
  sun.color.set(p.key);sun.intensity=p.sun;fill.intensity=p.fill
  fill.color.set(p.sky);fill.groundColor.set(p.ground)
  scene.fog=new T.FogExp2(p.mist,p.density);scene.environmentIntensity=p.ibl
  renderer.toneMappingExposure=p.ev
 }
 grade(preset)
 return {sun,fill,grade,async sky(url,yaw=0,intensity=.65){
  const tex=await new HDRLoader().loadAsync(url);tex.mapping=T.EquirectangularReflectionMapping
  scene.environment=scene.background=tex
  scene.backgroundRotation.y=scene.environmentRotation.y=yaw
  scene.backgroundIntensity=intensity
  return tex
 }}
}
export async function pbr(url,name,repeat=1){
 const loader=new T.TextureLoader()
 const [map,normalMap,roughnessMap]=await Promise.all(['diff','nor_gl','rough'].map(async k=>{
  const t=await loader.loadAsync(url('pbr/'+name+'_'+k+'_1k.jpg'))
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4
  if(k==='diff')t.colorSpace=T.SRGBColorSpace
  return t
 }))
 return new T.MeshStandardMaterial({map,normalMap,roughnessMap})
}
