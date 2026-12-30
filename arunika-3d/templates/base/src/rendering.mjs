import { artDirection } from './style.mjs'
import * as T from '../vendor/three.mjs'
import { loader, actor } from '../engine/animation/actor.mjs'
import { animator } from '../engine/animation/index.mjs'
import { stream } from '../systems/world-streaming/index.mjs'
import { environment, instances } from '../engine/rendering/index.mjs'
import { tiles, seed, house } from '../pipelines/terrain/index.mjs'
import { quality } from '../platforms/web/runtime.mjs'
const V = T.Vector3
const shape = (parent, geometry, color, x, y, z, light = false) => {
  const Mat = light ? T.MeshBasicMaterial : T.MeshLambertMaterial
  const m = new T.Mesh(
    geometry,
    new Mat(light ? { color } : { color, flatShading: true }),
  )
  m.position.set(x, y, z)
  m.castShadow = !light
  m.receiveShadow = !light
  parent.add(m)
  return m
}
async function propPlayer(cfg) {
  const root = new T.Group()
  const box = (w, h, d, color, x, y, z) =>
    shape(root, new T.BoxGeometry(w, h, d), color, x, y, z)
  if (cfg.surface === 'track') {
    box(1.55, 0.52, 2.98, 0xe13529, 0, 0.58, 0)
    box(1.25, 0.54, 1.52, 0x18384f, 0, 1, -0.08)
    box(1.34, 0.12, 1.4, 0xf5ad38, 0, 1.3, -0.08)
    box(0.24, 0.03, 0.65, 0xfff3de, 0, 0.85, 1.1)
    box(1.72, 0.12, 0.31, 0x162d48, 0, 1.02, -1.35)
    for (const side of [-1, 1]) {
      box(0.32, 0.14, 0.08, 0xffead3, 0.51 * side, 0.67, 1.5)
      box(0.35, 0.19, 0.08, 0xff341c, 0.51 * side, 0.67, -1.5)
      for (const front of [-1, 1]) {
        const tire = shape(
          root,
          new T.CylinderGeometry(0.34, 0.34, 0.25, 16),
          0x152133,
          side * 0.78,
          0.34,
          front * 0.96,
        )
        tire.rotation.z = Math.PI / 2
        shape(
          root,
          new T.CylinderGeometry(0.18, 0.18, 0.28, 8),
          0xbfcddd,
          side * 0.78,
          0.34,
          front * 0.96,
        ).rotation.z = Math.PI / 2
      }
    }
  } else if (cfg.preset === 'blank' && cfg.exemption) {
    const texture = await new T.TextureLoader().loadAsync(window.ASSETS?.ui_panel ?? cfg.required.ui_panel)
    texture.colorSpace = T.SRGBColorSpace
    const card = new T.Mesh(new T.BoxGeometry(1.2,.09,1.8),new T.MeshBasicMaterial({map:texture}))
    card.position.y = .14
    root.add(card)
    shape(root,new T.OctahedronGeometry(.32),0xffbb34,0,.31,0,true)
  } else throw Error('Aktor humanoid wajib memakai mannequin')
  return { root, skin: root, dispose() {} }
}
function arena(scene, cfg, g) {
  const track = cfg.surface === 'track',
    size = track ? 85 : cfg.preset === 'blank' ? cfg.bounds * 2 : 58
  const slab = (x, y, z, w, h, d, color) =>
    shape(scene, new T.BoxGeometry(w, h, d), color, x, y, z)
  slab(0, -0.6, 0, size, 1.2, size, track ? 0x508f70 : 0x385271)
  const grid = new T.GridHelper(size, Math.round(size / 2), 0x6eb2ba, 0x5a7899)
  grid.position.y = 0.012
  scene.add(grid)
  if (track) {
    const pts = g.targets
    pts.forEach((b, i) => {
      const a = pts[(i + 1) % pts.length],
        dx = a.x - b.x,
        dz = a.z - b.z
      const length = Math.hypot(dx, dz),
        yaw = Math.atan2(dx, dz)
      const x = (a.x + b.x) / 2,
        z = (a.z + b.z) / 2
      slab(x, 0.02, z, 8, 0.06, length + 8, 0x304052).rotation.y = yaw
      for (let j = 0; j < length; j += 4) {
        const u = b.x + (j * dx) / length,
          v = b.z + (j * dz) / length
        slab(u, 0.064, v, 0.11, 0.02, 1.85, 0xfbe2a6).rotation.y = yaw
        for (const s of [-1, 1])
          slab(
            u + ((s * dz) / length) * 4,
            0.07,
            v - ((s * dx) / length) * 4,
            0.32,
            0.1,
            3.92,
            j % 8 ? 0xe74a43 : 0xf5e9e2,
          ).rotation.y = yaw
      }
      for (const s of [-1, 1])
        slab(
          b.x + ((s * dz) / length) * 3.3,
          1.8,
          b.z - ((s * dx) / length) * 3.3,
          0.3,
          3.6,
          0.3,
          0xe5ecf6,
        )
      slab(b.x, 3.65, b.z, 7, 0.34, 0.4, 0xf5a62f).rotation.y = yaw
    })
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      slab(Math.sin(a) * 24, 1, Math.cos(a) * 24, 1.9, 2, 1.9, 0x765442)
      shape(
        scene,
        new T.ConeGeometry(2.6, 6, 6),
        0x155455,
        Math.sin(a) * 24,
        4,
        Math.cos(a) * 24,
      )
    }
  } else {
    for (const s of [-1, 1]) {
      slab((s * size) / 2, 0.05, 0, 0.21, 0.1, size, 0xf39c7c)
      slab(0, 0.05, (s * size) / 2, size, 0.1, 0.21, 0xf39c7c)
    }
  }
}
function numberTile(scene, t) {
  const colors = [0xd84e48, 0x316db2, 0x168365]
  shape(scene, new T.BoxGeometry(3, 0.24, 3), colors[t.index % 3], t.x, 0.12, t.z)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle = '#132339'
  c.beginPath()
  c.arc(64, 64, 60, 0, Math.PI * 2)
  c.fill()
  c.lineWidth = 5
  c.strokeStyle = '#e9e2bb'
  c.stroke()
  c.font = 'bold 80px sans-serif'
  c.fillStyle = 'white'
  c.textAlign = 'center'
  c.fillText(String(t.index + 1), 64, 92)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const label = new T.Sprite(new T.SpriteMaterial({ map }))
  label.scale.setScalar(1.75)
  label.position.set(t.x, 2.15, t.z)
  scene.add(label)
  return label
}

async function mannequin(cfg) {
  const libraries = {}
  for (const key of ['ual1','ual2']) {
    libraries[key] = await loader.loadAsync(window.ASSETS?.[key] ?? cfg.required[key])
  }
  const base = libraries.ual1.scene
  const clips = {}, animations = []
  for (const [mode,[lib,name]] of Object.entries(cfg.clips)) {
    const clip = libraries[lib].animations.find(c => c.name === name)
    if (!clip?.tracks.length || !clip.duration || clip.tracks.some(track =>
      !base.getObjectByName(track.name.split('.')[0])))
      throw Error('Rig atau klip tidak cocok: ' + name)
    clips[mode] = name
    animations.push(clip)
  }
  return (role, emit) => {
    const model = actor({scene:base,animations})
    const skin = model.skin.getObjectByProperty('isSkinnedMesh', true)
    if (!skin?.skeleton || skin.skeleton.bones.length !== 65 || !skin.geometry.attributes.skinWeight)
      throw Error('Mannequin UAL tidak memiliki rig yang sesuai')
    model.skin.traverse(m => {
      if (!m.isSkinnedMesh) return
      m.material = m.material.clone()
      const main = m.material.name.startsWith('M_Main')
      m.material.color.set(role === 'player' ? (main ? 0xffbb42 : 0x154d69)
        : (main ? 0xc93c48 : 0x40264b))
    })
    const driver = animator(model, {clips, emit, strict:true})
    return {role, model, driver, skin}
  }
}

async function placeModels(scene, field, cfg) {
  const models = []
  for (const o of field.fixed.filter(o => o.key)) {
    const path = 'assets/sketchfab/' + o.key + '.glb'
    const {scene:node} = await loader.loadAsync(window.ASSETS?.[o.key] ?? path)
    const box = new T.Box3().setFromObject(node), size = box.getSize(new V())
    const span = Math.max(size.x,size.z)
    if (!node.getObjectByProperty('isMesh', true) || !(span > 0) || !Number.isFinite(span))
      throw Error('Model Sketchfab kosong: ' + o.key)
    const scale = 2 * o.radius / span, center = box.getCenter(new V())
    const group = new T.Group()
    group.add(node)
    group.scale.setScalar(scale)
    group.position.set(o.x-center.x*scale, o.h-box.min.y*scale, o.z-center.z*scale)
    group.name = o.key
    scene.add(group)
    models.push(group)
  }
  if (cfg.sketchfab && models.length !== 2) throw Error('Model Sketchfab belum terpasang')
  return models
}

export async function display(canvas, g, cfg, settings, progress, emit) {
  const r = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(49, 1, 0.07, 180)
  const profile = quality(
    r,
    settings.profile === 'auto' ? window.BUILD?.profile || 'auto' : settings.profile,
  )
  const low = profile.mode === 'low',
    climate = environment(scene),
    sun = climate.sun
  sun.castShadow = profile.shadow
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, {
    left: -22,
    right: 22,
    top: 22,
    bottom: -22,
    near: 0.2,
    far: 100,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.04
  const style = artDirection(r, scene, cfg.visual)
  const hills = cfg.surface === 'hills'
  if (['arena', 'track'].includes(cfg.surface)) arena(scene, cfg, g)
  const terrain = tiles(g.height, cfg, low, g.field)
  const land = stream({
    size: 24,
    radius: Math.min(profile.radius, cfg.radius),
    budget: profile.mb * 1048576 * 0.36,
    load: terrain.load,
    attach: (m) => {
      style.apply(m.node)
      scene.add(m.node)
    },
    detach: (m) => scene.remove(m.node),
    dispose: (m) => m.free(),
  })
  const p = g.state.player
  if (hills) land.center(p.x, p.z)
  const resize = () => {
    profile.resize()
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()
  const waterGeo = new T.PlaneGeometry(180, 180, low ? 32 : 72, low ? 32 : 72).rotateX(
    -Math.PI / 2,
  )
  const water = new T.Mesh(
    waterGeo,
    new T.MeshPhongMaterial({ color: 0x298ea7, specular: 0xa7ffff, shininess: 40 }),
  )
  scene.add(water)
  const rand = seed(cfg.seed)
  const rings = []
  for (let n = 0; n < 32; n++) {
    const a = n * 2.4,
      s = rand() * 24 + 17
    rings.push({
      position: [75 * Math.sin(a), -9, 75 * Math.cos(a)],
      scale: [15, s, 16],
      color: n % 2 ? 0x587999 : 0x8e94af,
    })
  }
  const peaks = instances(
    new T.ConeGeometry(1, 1, 6),
    new T.MeshLambertMaterial({ flatShading: true }),
    rings,
  )
  scene.add(peaks)
  const cloud = []
  for (let n = 0; n < 40; n++) {
    const a = n * 2.4
    cloud.push({
      position: [52 * Math.sin(a), 11 + rand() * 12, 52 * Math.cos(a)],
      scale: [6 + rand() * 6, 1.1, 3.6],
    })
  }
  const clouds = instances(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: 0xfff2ca }),
    cloud,
  )
  scene.add(clouds)
  const marker = ({ x, y, z }, size = 1) => {
    const root = new T.Group()
    root.position.set(x, y, z)
    root.scale.setScalar(size)
    scene.add(root)
    shape(root, new T.CylinderGeometry(0.65, 0.94, 0.38, 8), 0x475569, 0, 0.13, 0)
    shape(root, new T.CylinderGeometry(0.55, 0.56, 0.18, 8), 0xffce59, 0, 0.4, 0, true)
    const glow = shape(
      root,
      new T.RingGeometry(1.03, 1.09, 24),
      0xffefae,
      0,
      0.17,
      0,
      true,
    )
    glow.rotation.x = -Math.PI / 2
    const star = shape(root, new T.OctahedronGeometry(0.46), 0xfff399, 0, 1.31, 0, true)
    star.scale.y = 1.44
    const ring = shape(
      root,
      new T.TorusGeometry(0.78, 0.039, 6, 32),
      0xffbb33,
      0,
      1.35,
      0,
      true,
    )
    const beam = shape(
      root,
      new T.CylinderGeometry(0.14, 0.29, 6, 8),
      0xffeb89,
      0,
      3.3,
      0,
      true,
    )
    beam.material.transparent = true
    beam.material.opacity = 0.27
    beam.material.depthWrite = false
    return { root, star, ring }
  }
  const markers = g.targets.map((t) => marker(t))
  const labels = cfg.preset === 'puzzle' ? g.targets.map((t) => numberTile(scene, t)) : []
  const beacon = marker(g.home, 1.4)
  const h = g.home,
    tower = new T.Group()
  if (cfg.preset === 'rpg') {
    tower.position.set(h.x, h.y, h.z - 3.2)
    scene.add(tower)
    shape(tower, new T.CylinderGeometry(1.37, 1.97, 6.7, 9), 0xfff0c4, 0, 3.2, 0)
    for (const y of [1.7, 4.6, 6.6])
      shape(
        tower,
        new T.CylinderGeometry(2.02 - y * 0.08, 2.06 - y * 0.08, 0.58, 9),
        0xdf4938,
        0,
        y,
        0,
      )
    shape(tower, new T.CylinderGeometry(1.06, 1.06, 1.53, 9), 0xffda65, 0, 7.47, 0, true)
    shape(tower, new T.ConeGeometry(1.83, 1.97, 9), 0x334663, 0, 9.13, 0)
    for (const sign of [-1, 1]) {
      const cabin = house(sign === 1 ? 1 : 2)
      const x = h.x + sign * 7,
        z = h.z - 5
      cabin.position.set(x, g.height(x, z) - 0.25, z)
      cabin.rotation.y = -sign * 0.46
      scene.add(cabin)
    }
  }
  if (cfg.preset === 'open-world') {
    for (const t of g.targets) {
      const cabin = house(1 + (t.index % 2))
      cabin.position.set(t.x + 4, g.height(t.x + 4, t.z - 2), t.z - 2)
      scene.add(cabin)
    }
  }
  for (const [x, z, y] of cfg.platforms) {
    shape(scene, new T.BoxGeometry(3.3, 0.85, 3.3), 0x486978, x, y - 0.47, z)
    shape(scene, new T.BoxGeometry(3.34, 0.15, 3.34), 0xffd568, x, y - 0.075, z)
  }
  if (!cfg.rig && (!['racing','blank'].includes(cfg.preset) || g.state.npcs.length || !cfg.exemption))
    throw Error('Proyek humanoid memerlukan mannequin UAL')
  const makeActor = cfg.rig ? await mannequin(cfg) : null
  const cast = cfg.rig ? [makeActor('player', emit), ...g.state.npcs.map(
    n => makeActor(n.faction === 'friendly' ? 'npc' : 'enemy'))] : []
  const foes = cast.slice(1).map(({model}) => {
    scene.add(model.root)
    return model.root
  })
  const models = await placeModels(scene, g.field, cfg)
  const shade = new T.MeshBasicMaterial({
    color: 0x28514e,
    opacity: 0.27,
    transparent: true,
    depthWrite: false,
  })
  for (const o of [...foes, ...markers.map((m) => m.root), tower]) {
    const blob = new T.Mesh(new T.CircleGeometry(o === tower ? 2.55 : 0.96, 12), shade)
    blob.rotation.x = -Math.PI / 2
    blob.position.set(0, 0.055, 0)
    o.add(blob)
  }
  const rainGeo = new T.BufferGeometry(),
    drops = new Float32Array(3 * (low ? 220 : 760))
  for (let i = 0; i < drops.length; i += 3)
    drops.set([rand() * 30 - 15, rand() * 14, rand() * 30 - 15], i)
  rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3))
  const rain = new T.Points(
    rainGeo,
    new T.PointsMaterial({ color: 0xd6edff, size: 0.06, transparent: true }),
  )
  scene.add(rain)
  progress(35)
  let hero, animation
  if (cfg.rig) {
    hero = cast[0].model
    animation = cast[0].driver
  } else {
    hero = await propPlayer(cfg)
    animation = {
      step(p) {
        hero.root.position.set(p.x, p.y, p.z)
        hero.root.rotation.y = cfg.surface === 'track' ? -p.yaw : p.yaw
      },
    }
  }
  const laser = shape(
    hero.root,
    new T.BoxGeometry(0.075, 0.075, 22),
    0x8fffff,
    0,
    1,
    11,
    true,
  )
  laser.visible = false
  scene.add(hero.root)
  const spark = instances(
    new T.OctahedronGeometry(0.043),
    new T.MeshBasicMaterial({ color: 0xfff6b5 }),
    Array.from({ length: 100 }, () => ({
      position: [rand() * 32 - 16, rand() * 4, rand() * 32 - 16],
    })),
  )
  scene.add(spark)
  const flashMap = await new T.TextureLoader().loadAsync(
    window.ASSETS?.vfx_slash ?? cfg.effects.vfx_slash,
  )
  flashMap.colorSpace = T.SRGBColorSpace
  const flash = new T.Sprite(
    new T.SpriteMaterial({
      map: flashMap,
      transparent: true,
      depthWrite: false,
      color: 0xffe68a,
    }),
  )
  flash.visible = false
  scene.add(flash)
  let burstAge = 1
  function burst() {
    burstAge = 0
    flash.position.set(p.x + Math.sin(p.yaw), p.y + 1.2, p.z + Math.cos(p.yaw))
    flash.material.rotation = p.yaw
  }
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.57, 24),
    new T.MeshBasicMaterial({
      color: 0x192839,
      transparent: true,
      opacity: 0.31,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  const towers = (cfg.pads ?? []).map(([x,z]) => {
    shape(scene, new T.CylinderGeometry(1.2,1.2,0.15,8), 0xffbc55, x,0.08,z)
    return shape(scene, new T.CylinderGeometry(0.4,0.7,1,8), 0x49d5e4, x,1,z)
  })
  if (cfg.preset === 'tower-defense') {
    shape(scene, new T.BoxGeometry(2,0.08,22), 0x817368, 0,0.04,-1)
    shape(scene, new T.BoxGeometry(3,2,2), 0x55ddcc, 0,1,g.home.z)
  }
  let torch, shelter
  if (cfg.preset === 'horror') {
    torch = new T.SpotLight(0xffeec0, 95, 22, 0.61, 0.5)
    scene.add(torch, torch.target)
    for (const sign of [-1,1])
      shape(scene, new T.BoxGeometry(0.5,3.6,0.5), 0x976547, g.home.x + sign*1.7,1.8,g.home.z)
    shape(scene, new T.BoxGeometry(4,0.5,0.5), 0x976547, g.home.x,3.7,g.home.z)
  }
  if (cfg.preset === 'survival')
    shelter = shape(scene, new T.ConeGeometry(2.4,3.5,4), 0xe58043, g.home.x+2,1.75,g.home.z)
  hero.root.visible = cfg.camera !== 'first'
  style.apply(scene)
  style.outline?.(hero.root)
  foes.forEach(foe => style.outline?.(foe))
  progress(90)
  const focus = new V(),
    goal = new V()
  let smoothY = p.y
  function frame(dt, yaw, pitch = 0) {
    burstAge += dt
    flash.visible = !settings.reducedMotion && burstAge < 0.25
    if (flash.visible) {
      flash.scale.setScalar(1.1 + burstAge * 6)
      flash.material.opacity = 1 - burstAge * 4
    }
    profile.sample(dt)
    if (hills) land.center(p.x, p.z)
    const t = settings.reducedMotion ? 0 : g.state.time,
      wet = climate.update(p, g.state.hour, cfg.weather, dt)
    style.update(sun)
    if (torch) {
      torch.visible = g.state.extra.lamp
      torch.position.set(p.x, p.y + 1.65, p.z)
      torch.target.position.set(p.x - Math.sin(yaw)*7, p.y+0.3+pitch, p.z - Math.cos(yaw)*7)
      scene.fog.density = 0.09
    }
    if (shelter) shelter.visible = g.state.extra.shelter
    towers.forEach((tower, i) => {
      const level = g.state.extra.levels[i]
      tower.visible = level > 0
      tower.scale.y = 1 + level
      tower.position.y = tower.scale.y / 2
    })
    spark.visible = !settings.reducedMotion
    spark.position.set(p.x, 0.14 * Math.sin(t), p.z)
    spark.rotation.y = t * 0.036
    rain.visible = !settings.reducedMotion && wet > 0.03
    rain.material.opacity = wet
    rain.position.set(p.x, 0, p.z)
    if (rain.visible) {
      for (let i = 1; i < drops.length; i += 3) drops[i] = (drops[i] - dt * 12 + 14) % 14
      rainGeo.attributes.position.needsUpdate = true
    }
    water.position.set(p.x, cfg.surface === 'sky' ? -4 : -0.56, p.z)
    peaks.position.set(p.x, 0, p.z)
    clouds.position.copy(peaks.position)
    const a = waterGeo.attributes.position
    for (let i = 0; i < a.count; i++)
      a.setY(
        i,
        0.07 * Math.sin((a.getX(i) + p.x) * 0.83 + t * 2) +
          0.045 * Math.cos((a.getZ(i) + p.z) * 1.7 - t),
      )
    a.needsUpdate = true
    if (!low) waterGeo.computeVertexNormals()
    animation.step(p, dt)
    laser.visible = cfg.preset === 'shooter' && p.cool > 0.22
    shadow.position.set(
      p.x,
      Math.max(g.height(p.x, p.z), p.grounded ? p.y : -10) + 0.076,
      p.z,
    )
    if (g.state.npcs.length !== foes.length) throw Error('Jumlah mannequin NPC tidak cocok')
    for (let i = 0; i < foes.length; i++) {
      const n = g.state.npcs[i], root = foes[i], member = cast[i+1]
      const speed = member.started && dt ? Math.hypot(n.x-root.position.x,n.z-root.position.z)/dt : 0
      member.started = true
      member.driver.step({...n, grounded:true, vx:speed, vz:0, y:g.height(n.x,n.z)},dt)
      root.visible = n.hp > 0 || !member.driver.action.paused
    }
    for (const {model,skin,driver} of cast) {
      if (model.root.parent !== scene || !model.root.getObjectById(skin.id) ||
          !skin.visible || !skin.isSkinnedMesh || !driver.action?.isScheduled())
        throw Error('Aktor UAL tidak aktif')
    }
    const alive = g.active()
    markers.forEach(
      (m, i) => (m.root.visible = !labels.length && alive.includes(g.targets[i])),
    )
    labels.forEach((m, i) => (m.visible = alive.includes(g.targets[i])))
    beacon.root.visible = alive.includes(g.home)
    for (const m of [...markers, beacon]) {
      m.star.rotation.y = t * 1.4
      m.star.position.y = 1.35 + 0.14 * Math.sin(t * 3)
      m.ring.rotation.y = t * 0.85
    }
    smoothY = T.MathUtils.damp(smoothY, p.y, 7, dt)
    const overhead = cfg.camera !== 'third' && ['sky', 'arena', 'track'].includes(cfg.surface)
    const arm = camera.aspect < 1 ? 10 : hills ? 7.45 : 10.5
    camera.position.set(
      p.x + Math.sin(yaw) * arm,
      smoothY + (overhead ? 10.5 : hills ? 3.35 : 6.2),
      p.z + Math.cos(yaw) * arm,
    )
    focus.set(
      p.x - Math.sin(yaw) * 2.7,
      smoothY + (overhead ? 0.6 : hills ? 1.45 : 2.55),
      p.z - Math.cos(yaw) * 2.7,
    )
    if (cfg.camera === 'first') {
      camera.position.set(p.x, smoothY + 1.65, p.z)
      focus.y = smoothY + 1.4 + pitch
    } else if (cfg.camera === 'top') {
      camera.position.set(p.x + Math.sin(yaw), smoothY + 18, p.z + Math.cos(yaw))
      focus.set(p.x, smoothY, p.z)
    } else focus.y += pitch
    camera.lookAt(focus)
    r.render(scene, camera)
    const target = g.next()
    goal.set(target.x, target.y + 2.95, target.z).project(camera)
    return goal
  }
  return {
    frame,
    cast, models, scene, camera,
    burst,
    profile,
    dispose() {
      removeEventListener('resize', resize)
      hero.dispose()
      cast.slice(1).forEach(({model}) => model.dispose())
      land.dispose()
      terrain.dispose()
      style.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
        if (o.isInstancedMesh) o.dispose()
      })
      labels.forEach((m) => m.material.map.dispose())
      flashMap.dispose()
      r.dispose()
    },
  }
}
