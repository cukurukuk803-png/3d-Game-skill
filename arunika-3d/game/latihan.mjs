import * as T from '../vendor/three.mjs'
import {rigidWorld} from './systems/bodies.mjs'
import {lighting} from './systems/light.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,90)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
scene.background=new T.Color(0x394c52)
camera.position.set(4,3,7)
camera.lookAt(0,1.4,0)
function size(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth,innerHeight)
}
size()
addEventListener('resize',size)
lighting(scene,renderer,'senja')
const plane=new T.Mesh(new T.BoxGeometry(12,.4,12),new T.MeshStandardMaterial({color:0x77827a}))
plane.position.y=-.2
plane.receiveShadow=true
const ball=new T.Mesh(new T.SphereGeometry(.42,32,18),new T.MeshStandardMaterial({color:0xe76c32,roughness:.37}))
ball.castShadow=true
scene.add(plane,ball)
const sim=rigidWorld(9.81)
sim.box([12,.4,12],[0,-.2,0])
const body=sim.sphere(.42,[0,3,0],1,ball)
document.querySelector('button').onclick=()=>{
  body.position.set(0,3,0)
  body.velocity.setZero()
  body.angularVelocity.setZero()
  body.wakeUp()
}
let last=performance.now()
renderer.setAnimationLoop(now=>{
  sim.update((now-last)/1000)
  last=now
  renderer.render(scene,camera)
})
