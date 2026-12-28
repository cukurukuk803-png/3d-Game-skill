import * as T from '../../vendor/three.mjs'
import { GLTFLoader } from '../../vendor/GLTFLoader.mjs'
import { clone } from '../../vendor/SkeletonUtils.mjs'
export const loader = new GLTFLoader()
export function actor({ scene, animations }, { scale = 1, offset = 0 } = {}) {
  const root = new T.Group(),
    skin = clone(scene)
  root.add(skin)
  skin.scale.multiplyScalar(scale)
  skin.rotation.y += offset
  skin.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
    }
  })
  const mixer = new T.AnimationMixer(skin)
  const clips = new Map(animations.map((c, i) => [c.name || 'clip-' + i, c]))
  let current
  function play(name, fade = 0.16, rate = 1, once = false) {
    const clip = clips.get(name)
    if (!clip) throw Error('Klip tidak ditemukan: ' + name)
    const a = mixer.clipAction(clip)
    if (current === a && a.isRunning()) {
      a.timeScale = rate
      return a
    }
    a.reset().setEffectiveTimeScale(rate).setEffectiveWeight(1)
    a.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
    a.clampWhenFinished = once
    if (current && a !== current) {
      current.fadeOut(fade)
      a.fadeIn(fade)
    }
    a.play()
    current = a
    return a
  }
  return {
    root,
    skin,
    clips,
    play,
    mixer,
    update: (dt) => mixer.update(dt),
    attach(name, item) {
      const bone = skin.getObjectByName(name)
      if (!bone?.isBone) throw Error('Joint ' + name + ' tidak ada')
      bone.add(item)
      return item
    },
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(skin)
      root.removeFromParent()
    },
  }
}
export function locomotion(a, p, fox = false) {
  const v = Math.hypot(p.vx, p.vz)
  const name = fox
    ? v < 0.12
      ? 'Survey'
      : v < 3.5
        ? 'Walk'
        : 'Run'
    : !p.grounded
      ? 'Jump_Idle'
      : v < 0.12
        ? 'Idle'
        : v < 3.5
          ? 'Walking_A'
          : 'Running_A'
  a.play(name, 0.16, fox && v > 0.12 ? Math.max(0.55, v / (v < 3.5 ? 2.1 : 5)) : 1)
  a.root.position.set(p.x, p.y, p.z)
  a.root.rotation.y = p.yaw
}
