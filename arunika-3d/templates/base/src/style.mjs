import * as T from '../vendor/three.mjs'

// Reuse converted materials across streamed tiles and instanced meshes.
export function artDirection(renderer, scene, style) {
  if (!style) return { apply() {}, update() {}, dispose() {} }
  const { material, palette, bands } = style
  const cache = new Map()
  const tint = new T.Color(palette.tint), sky = new T.Color(palette.sky)
  const gradient = bands && new T.DataTexture(new Uint8Array(bands), bands.length, 1, T.RedFormat)
  if (gradient) {
    gradient.magFilter = gradient.minFilter = T.NearestFilter
    gradient.needsUpdate = true
  }
  if (style.toneMapping === 'aces') renderer.toneMapping = T.ACESFilmicToneMapping
  document.body.style.fontFamily = style.font
  document.body.style.setProperty('--gold', palette.accent)
  function convert(old) {
    if (!old || old.transparent || !(old.isMeshLambertMaterial || old.isMeshStandardMaterial)) return old
    if (cache.has(old)) return cache.get(old)
    const common = {
      color: old.color.clone().lerp(tint, material === 'flat' ? 0.24 : 0.09),
      side: old.side, map: old.map, vertexColors: old.vertexColors,
    }
    const mat = material === 'toon'
      ? new T.MeshToonMaterial({ ...common, gradientMap: gradient })
      : material === 'standard'
        ? new T.MeshStandardMaterial({ ...common, roughness: style.roughness })
        : new T.MeshLambertMaterial({ ...common, flatShading: true })
    cache.set(old, mat)
    return mat
  }
  // Inverted hull on actors only. Preserve bone weights and avoid outlining terrain.
  const ink = gradient && new T.MeshBasicMaterial({ color: 0x191734, side: T.BackSide })
  const seen = new WeakSet()
  return {
    outline(root) {
      if (!ink) return
      const meshes = []
      root.traverse(o => {
        if (o.isMesh && o.material?.isMeshToonMaterial && o.geometry.attributes.normal)
          meshes.push(o)
      })
      for (const mesh of meshes) {
        const edge = mesh.clone(false)
        edge.name = ''
        edge.material = ink
        edge.geometry = mesh.geometry.clone()
        const { position, normal } = edge.geometry.attributes
        const v = new T.Vector3(), axis = new T.Vector3()
        for (let i = 0; i < position.count; i++) {
          v.fromBufferAttribute(position, i)
          v.addScaledVector(axis.fromBufferAttribute(normal, i), 0.026)
          position.setXYZ(i, v.x, v.y, v.z)
        }
        edge.position.setScalar(0)
        edge.rotation.set(0, 0, 0)
        edge.scale.setScalar(1)
        edge.castShadow = edge.receiveShadow = false
        mesh.add(edge)
      }
    },
    apply(root) {
      root.traverse(o => {
        if (!o.isMesh || seen.has(o)) return
        seen.add(o)
        o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material)
      })
    },
    update(sun) {
      sun.intensity *= style.sun
      scene.background.lerp(sky, Math.min(0.65, sun.intensity / 4))
      scene.fog.color.copy(scene.background)
      scene.fog.density += style.fog - 0.017
    },
    dispose() {
      ink?.dispose()
      gradient?.dispose()
      for (const mat of cache.values()) mat.dispose()
    },
  }
}
