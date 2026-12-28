import { persist, restore } from './save.mjs'
import { guide, text } from './lang/id.mjs'
import {
  T,
  tex,
  mesh,
  cube,
  cyl,
  group,
  mat,
  glowMap,
  reflection,
  shadow,
} from './art.mjs'
import { town } from './city.mjs'
import { automobile } from './vehicles.mjs'
import { modelLibrary, decorate, citizen, trafficCar } from './models.mjs'
import { Game, turn, dist, roads, L, S, walls, styles, rng } from './sim.mjs'
import { fixedStep, clamp, damp } from '../lib/motion.mjs'
import { $, hud, drawMap, cash } from './hud.mjs'
import { effects } from './sfx.mjs'
async function boot() {
  const view = $('view'),
    r = new T.WebGLRenderer({
      canvas: view,
      powerPreference: 'high-performance',
      antialias: true,
    })
  const gl = r.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu =
    dbg &&
    /swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  const low = cpu || innerWidth < 800 || location.search.includes('low')
  r.shadowMap.enabled = !low
  r.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(49, 1, 0.075, 960)
  scene.environment = reflection()
  const sun = new T.DirectionalLight(0xffd2a2, 2.23),
    hemi = new T.HemisphereLight(0xfff2f5, 0x9c697d, 1.79)
  scene.add(sun, sun.target, hemi)
  const fill = new T.DirectionalLight(0x82cdfb, 1.14)
  fill.position.set(-10, 12, 8)
  scene.add(fill)
  sun.castShadow = !low
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -46,
    right: 46,
    top: 46,
    bottom: -46,
    near: 0.15,
    far: 256,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.0002
  const [lib, asphalt] = await Promise.all([
    modelLibrary(),
    new T.TextureLoader().loadAsync(globalThis.ROAD || 'assets/road.jpg'),
    document.fonts.load('64px Anton'),
    document.fonts.load('14px Barlow'),
  ])
  const sky = town(scene, asphalt, low),
    sfx = effects(),
    glow = glowMap()
  const props = decorate(scene, lib, low)
  const garage = group(scene, -2 * S, 0, L + 9)
  mesh(cube, mat(0x2b2840), garage, 0, 3.98, 0, 14, 0.45, 4)
  for (const x of [-6.45, 6.45]) mesh(cube, mat(0x353147), garage, x, 2, 0, 0.48, 4, 0.48)
  const sign = tex(512, 128, (c) => {
    c.fillStyle = '#302342'
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#72fff6'
    c.textAlign = 'center'
    c.font = '80px Anton'
    c.fillText('BARA MOTOR', 256, 94)
  })
  mesh(cube, new T.MeshBasicMaterial({ map: sign }), garage, 0, 4.83, 0, 10, 2.2, 0.5)
  const marker = group(scene),
    gold = mat(0xffc645, true)
  const halo = mesh(
    new T.RingGeometry(2.48, 2.66, 52),
    new T.MeshBasicMaterial({ color: 0xffd65a, side: T.DoubleSide }),
    marker,
    0,
    0.097,
    0,
  )
  halo.rotation.x = -Math.PI / 2
  const column = mesh(
    new T.CylinderGeometry(2.58, 2.58, 2.15, 42, 1, true),
    new T.MeshBasicMaterial({
      map: tex(4, 128, (c) => {
        let g = c.createLinearGradient(0, 0, 0, 128)
        g.addColorStop(0, '#ffc33700')
        g.addColorStop(1, '#ffb22fbb')
        c.fillStyle = g
        c.fillRect(0, 0, 4, 128)
      }),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    }),
    marker,
    0,
    1.14,
    0,
  )
  const point = mesh(new T.OctahedronGeometry(0.65), gold, marker, 0, 3.5, 0)
  const bag = group(marker)
  mesh(cube, mat(0x1c1c30), bag, 0, 0.426, 0, 1.12, 0.78, 0.53)
  mesh(cube, gold, bag, 0, 0.431, 0, 1.14, 0.15, 0.55)
  mesh(new T.TorusGeometry(0.22, 0.042, 6, 18), mat(0x21192d), bag, 0, 0.821, 0)
  const gameKeys = {},
    downTouch = new Map(),
    inputs = {
      w: 'up',
      a: 'left',
      s: 'down',
      d: 'right',
      arrowup: 'up',
      arrowdown: 'down',
      arrowleft: 'left',
      arrowright: 'right',
      shift: 'turbo',
      ' ': 'stop',
    }
  let game,
    mode = 'menu',
    intro = true,
    viewYaw = 0,
    viewPitch = 0,
    drag = null,
    lookTimer = 0,
    toastTime = 0,
    kick = false,
    time = 0,
    prev = 0,
    behind = false
  let record = 0
  try {
    record = Number(localStorage.getItem('teluk-bara-record')) || 0
  } catch {}
  const storage = {
    getItem: (k) => localStorage.getItem(k),
    setItem: (k, v) => localStorage.setItem(k, v),
  }
  let audio = false,
    storedAudio = false,
    lost = false,
    lastSave = 0
  try {
    storedAudio = storage.getItem('teluk-bara/sound') === 'on'
  } catch {}
  function save() {
    if (!game || intro || game.result) return
    lastSave = game.t
    if (!persist(storage, game, viewYaw, viewPitch)) notify(text.error)
  }
  function menu() {
    for (const [id, kind] of [
      ['continueStory', 'story'],
      ['continueFree', 'free'],
    ]) {
      const btn = $(id)
      btn.hidden = !restore(storage, kind)
      btn.textContent = text[id]
      btn.onclick = () => initialize(kind, true)
    }
  }
  view.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    save()
    lost = true
    clear()
    sfx.update(game, false)
    $('recovery').hidden = false
    $('graphicsMessage').textContent = text.lost
  })
  view.addEventListener('webglcontextrestored', () => {
    $('graphicsMessage').textContent = text.restored
  })
  $('reload').onclick = () => location.reload()
  addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save()
      if (mode === 'play') sheet('pause')
    }
  })
  const cars = [],
    traffic = [],
    patrol = [],
    pedestrians = [],
    loot = [],
    hero = citizen(scene, lib, 0xee4829, true)
  const rand = rng(872)
  const npcColors = [0x5dc9d7, 0xca3f65, 0xfca442, 0xc8b7df, 0x5c8278, 0xf3e3c5]
  for (let i = 0; i < 40; i++)
    pedestrians.push({
      visual: citizen(scene, lib, npcColors[i % 6], false, i),
      x: roads[i % 7] + (i % 2 ? -12 : 12),
      z: -L + ((i % 6) + 0.5) * S,
      start: rand() * 5,
      rate: rand() * 0.73 + 0.9,
    })
  for (const [z, x, start] of [
    [183, 216, 3.65],
    [138, 239.25, 1.94],
    [123, 215.88, 1.83],
    [142, 216.9, 0.42],
    [23, 239.1, 1.31],
  ]) {
    const i = pedestrians.length
    pedestrians.push({
      visual: citizen(scene, lib, npcColors[(i + 2) % 6], false, i),
      x,
      z,
      start,
      rate: 1.13,
    })
  }
  function notify(message, kind) {
    if (kind) sfx.play(kind)
    if (kind === 'bump') return
    $('toast').textContent = message
    toastTime = 2.32
  }
  function populate() {
    for (const c of game.cars) cars.push(automobile(scene, c, glow, true))
    for (const c of game.traffic)
      traffic.push(
        c.type === 1 && lib.sport
          ? trafficCar(scene, lib)
          : automobile(scene, c, glow, false),
      )
    for (let i = 0; i < 2; i++)
      patrol.push(automobile(scene, { color: 0x222244, type: 1 }, glow, true, true))
    for (const l of game.loot) {
      const g = group(scene, l.x, 0.58, l.z)
      mesh(cube, mat(0x26e2bf, true), g, 0, 0, 0, 0.79, 0.74, 0.79)
      mesh(cube, mat(0x1c3e52), g, 0, 0, 0, 0.815, 0.152, 0.815)
      mesh(cube, mat(0x1c3e52), g, 0, 0, 0, 0.173, 0.79, 0.818)
      loot.push(g)
    }
  }
  function clear() {
    for (const k in gameKeys) delete gameKeys[k]
    kick = behind = false
    drag = null
    downTouch.clear()
    document.querySelectorAll('[data-key]').forEach((b) => b.classList.remove('active'))
  }
  function switchMode(next) {
    if (mode === 'play' && next !== 'play') save()
    mode = next
    clear()
    $('hud').hidden = mode !== 'play'
    $('pause').hidden = mode !== 'play'
    $('info').hidden = mode !== 'menu'
    $('actions').hidden = !['menu', 'play'].includes(mode)
    $('cover').hidden = mode !== 'menu'
    $('mapScreen').hidden = mode !== 'map'
    $('freeze').hidden = !['end', 'pause', 'help'].includes(mode)
    if (mode === 'map') drawMap(game, true)
    if (mode === 'play' && !intro) lookTimer = 0.32
    sfx.update(game, mode === 'play')
  }
  function initialize(kind, resume = false) {
    if (!kind) save()
    const old = kind && restore(storage, kind, notify)
    if (kind && old && !resume) {
      $('reset').showModal()
      $('confirmReset').onclick = () => {
        $('reset').close()
        launch(kind)
      }
      return
    }
    if (resume && !old) {
      menu()
      return
    }
    launch(kind, resume ? old : null)
  }
  function launch(kind, old) {
    if (kind && storedAudio && !audio) $('mute').click()
    game = old?.game ?? new Game(kind || 'free', notify)
    lastSave = game.t
    intro = !kind
    viewYaw = old?.yaw ?? 0
    viewPitch = old?.pitch ?? 0
    lookTimer = 0
    toastTime = 0
    $('toast').textContent = ''
    switchMode(kind ? 'play' : 'menu')
    if (!kind) menu()
    else if (!old) save()
    if (kind === 'free') notify(text.free)
  }
  function sheet(type) {
    switchMode(type)
    const win = game.result === 'Selesai',
      ended = type === 'end',
      info = type === 'help'
    $('credits').hidden = !info
    $('reason').textContent = ended
      ? win
        ? 'Kontrak tuntas'
        : game.result
      : info
        ? 'Cara main'
        : 'Jeda'
    $('eyebrow').textContent = ended
      ? 'TELUK BARA   /   HASIL'
      : 'TELUK BARA   /   KONTROL'
    if (ended) {
      record = Math.max(record, game.cash)
      try {
        localStorage.setItem('teluk-bara-record', record)
      } catch {}
    }
    $('explain').textContent = ended
      ? (win
          ? 'Tas terkirim. Mobil kembali ke garasi.'
          : 'Coba jalur lain atau ganti mobil di tepi jalan.') +
        '\n\nPendapatan   ' +
        cash(game.cash) +
        '\nRekor   ' +
        cash(record) +
        '\nPeti   ' +
        game.collected +
        ' / 12   ·   ' +
        Math.floor(game.t) +
        ' detik'
      : guide
    $('resume').textContent = ended ? 'Main lagi' : info ? 'Kembali' : 'Lanjutkan'
    $('again').hidden = type !== 'pause'
    $('quit').hidden = info
  }
  function swap() {
    if (game.swap()) {
      viewYaw = game.p.yaw
      viewPitch = lookTimer = 0
    }
  }
  function action(k) {
    if (lost || $('reset').open) return
    if (k === 'escape') {
      if (mode === 'play') sheet('pause')
      else if (mode === 'pause' || mode === 'map') switchMode('play')
      else if (mode === 'help') switchMode('menu')
      return
    }
    if (mode === 'menu' && k === 'enter') {
      initialize('story')
      return
    }
    if (k === 'm' && mode === 'map') {
      switchMode('play')
      return
    }
    if (mode !== 'play') return
    if (k === 'm') switchMode('map')
    if (k === 'f') swap()
    if (k === 'h' && game.ride) sfx.play('horn')
    if (k === 'r') game.resetPos()
    if (k === 'c') behind = true
    if (k === ' ') kick = true
    if (inputs[k]) gameKeys[inputs[k]] = true
  }
  $('start').onclick = () => initialize('story')
  $('free').onclick = () => initialize('free')
  $('quit').onclick = () => initialize(null)
  $('resume').onclick = () =>
    mode === 'end' ? initialize(game.mode) : switchMode(mode === 'help' ? 'menu' : 'play')
  $('again').onclick = () => {
    game.resetPos()
    switchMode('play')
  }
  $('minimap').onclick = () => switchMode('map')
  $('close').onclick = () => switchMode('play')
  $('big').onclick = (e) => {
    if (game.mode !== 'free') return
    const b = $('big').getBoundingClientRect()
    game.pin = {
      x: clamp(((e.clientX - b.x) / b.width - 0.5) * (2 * L + 56), -L, L),
      z: clamp(((e.clientY - b.y) / b.height - 0.5) * (2 * L + 56), -L, L),
    }
    const a = game.pin,
      sx = Math.round(a.x / S) * S,
      sz = Math.round(a.z / S) * S
    if (Math.abs(sx - a.x) < Math.abs(sz - a.z)) a.x = sx
    else a.z = sz
    drawMap(game, true)
  }
  $('info').onclick = () => sheet('help')
  $('pause').onclick = () => sheet('pause')
  $('mute').onclick = () => {
    try {
      const on = sfx.toggle()
      audio = storedAudio = on
      try {
        storage.setItem('teluk-bara/sound', on ? 'on' : 'off')
      } catch {}
      $('mute').classList.toggle('on', on)
      $('mute').setAttribute('aria-label', on ? 'Matikan suara' : 'Aktifkan suara')
    } catch {
      $('mute').hidden = true
    }
  }
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase()
    if (lost || $('reset').open) return
    if (inputs[k] || ['enter', 'escape', 'm', 'c', 'f', 'r', 'h'].includes(k))
      e.preventDefault()
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) action(k)
  })
  addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase()
    if (inputs[k]) gameKeys[inputs[k]] = false
    if (k === 'c') behind = false
  })
  addEventListener('blur', () => {
    if (mode === 'play') sheet('pause')
    clear()
  })
  for (const b of document.querySelectorAll('[data-key]')) {
    const k = b.dataset.key
    b.onpointerdown = (e) => {
      if (mode !== 'play') return
      b.setPointerCapture(e.pointerId)
      b.classList.add('active')
      if (k === 'swap') swap()
      else {
        downTouch.set(e.pointerId, k)
        gameKeys[k] = true
        if (k === 'stop') kick = true
      }
    }
    b.onlostpointercapture = (e) => {
      downTouch.delete(e.pointerId)
      if (![...downTouch.values()].includes(k)) {
        gameKeys[k] = false
        b.classList.remove('active')
      }
    }
  }
  view.onpointerdown = (e) => {
    if (mode === 'play') {
      view.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY }
    }
  }
  view.onlostpointercapture = () => (drag = null)
  view.onpointermove = (e) => {
    if (drag) {
      viewYaw += (e.clientX - drag.x) * 0.0058
      viewPitch = clamp(viewPitch + (e.clientY - drag.y) * 0.006, -0.13, 0.54)
      lookTimer = 1.6
      drag = { x: e.clientX, y: e.clientY }
    }
  }
  const step = fixedStep((dt) => {
    const move = { ...gameKeys, view: viewYaw, jump: kick }
    const level = game.level,
      cash = game.cash
    kick = false
    game.tick(dt, move)
    if (
      !game.result &&
      (game.t - lastSave >= 10 || game.level !== level || game.cash !== cash)
    )
      save()
    if (game.pin && dist(game.p, game.pin) < 6) {
      game.pin = null
      notify('Penanda tercapai')
    }
    if (game.result && mode === 'play') sheet('end')
  })
  function resize() {
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    const cap = cpu ? 520000 : low ? 980000 : 2300000
    r.setPixelRatio(
      Math.min(devicePixelRatio, 1.65, Math.sqrt(cap / (innerWidth * innerHeight))),
    )
    r.setSize(innerWidth, innerHeight, false)
  }
  addEventListener('resize', resize)
  resize()
  const target = new T.Vector3(),
    eye = new T.Vector3()
  function camera(dt) {
    const p = game.p,
      c = game.ride
    let fov
    if (intro) {
      const phone = cam.aspect < 0.86,
        k = Math.sin(time * 0.21) * 0.09
      if (phone) {
        eye.set(p.x - 5.48, 1.91, p.z + 6.42)
        target.set(p.x + 0.915, 2.99, p.z - 0.82)
        fov = 69
      } else {
        eye.set(p.x - 4.05 + k, 1.77, p.z + 5.64)
        target.set(p.x - 1.018, 1.27, p.z - 0.94)
        fov = clamp(77 / cam.aspect, 47, 73)
      }
    } else {
      if (c && lookTimer <= 0 && !drag) {
        viewYaw += turn(viewYaw, p.yaw) * (1 - Math.exp(-dt * 5.1))
        viewPitch = damp(viewPitch, 0, 4, dt)
      }
      const yaw = viewYaw + (behind ? Math.PI : 0),
        dx = Math.sin(yaw),
        dz = -Math.cos(yaw),
        speed = Math.abs(p.speed)
      const reach = c ? 7.55 + speed * 0.035 + (cam.aspect < 0.7 ? 1.3 : 0) : 4.65,
        ground = c ? 1.21 : 1.24 + p.y
      const pitch = (c ? 0.303 : 0.262) + viewPitch
      let arm = reach
      for (let f = 0.25; f <= reach; f += 0.23) {
        const x = p.x - dx * f,
          z = p.z - dz * f
        if (
          walls.some(
            (b) => Math.abs(x - b.x) < b.w + 0.37 && Math.abs(z - b.z) < b.h + 0.37,
          )
        ) {
          arm = Math.max(0.6, f - 0.35)
          break
        }
      }
      eye.set(
        p.x - dx * arm,
        ground + Math.tan(pitch) * arm + Math.min(1, (reach - arm) * 0.62),
        p.z - dz * arm,
      )
      target.set(p.x + dx * 3.15, ground + 0.04, p.z + dz * 3.15)
      fov =
        (c ? 57 + speed * 0.238 + (c.boosting ? 3 : 0) : 55) + (cam.aspect < 1 ? 9 : 0)
      if (game.shake > 0.01) eye.y += game.shake * (Math.random() - 0.5) * 0.37
    }
    cam.position.copy(eye)
    cam.lookAt(target)
    cam.fov = fov
    cam.updateProjectionMatrix()
    sky(eye, time)
    sun.target.position.set(p.x, 0, p.z)
    sun.position.set(p.x + 54, 42, p.z - 68)
  }
  function visuals() {
    const p = game.p,
      target = game.target
    props(p, time)
    function renderCar(item, a, rad) {
      item.root.visible = !!a && dist(a, p) < rad
      if (item.root.visible) item.update(a, time)
    }
    cars.forEach((o, i) => renderCar(o, game.cars[i], 109))
    traffic.forEach((o, i) => renderCar(o, game.traffic[i], 123))
    patrol.forEach((o, i) => renderCar(o, game.cops[i], 166))
    hero.root.visible = !game.ride
    if (hero.root.visible) hero.update(game.person, time)
    for (const n of pedestrians) {
      const f = n.start + time * n.rate * 0.082
      const a = {
        x: n.x,
        z: n.z + Math.sin(f) * 20,
        yaw: Math.cos(f) > 0 ? Math.PI : 0,
        speed: 1.5,
      }
      n.visual.root.visible = dist(p, a) < (low ? 52 : 97)
      if (n.visual.root.visible) n.visual.update(a, time + n.start)
    }
    loot.forEach((g, i) => {
      g.visible = !game.loot[i].taken && dist(p, game.loot[i]) < 90
      if (g.visible) {
        g.rotation.y = time * 1.3
        g.position.y = 0.76 + Math.sin(i + time * 3) * 0.1
      }
    })
    marker.visible = !!target
    if (target) {
      marker.position.set(target.x, 0, target.z)
      const pickup = game.level === 0 && game.mode === 'story'
      bag.visible = pickup
      halo.scale.setScalar(pickup ? 1 : 2.81)
      column.scale.set(pickup ? 1 : 2.81, 1, pickup ? 1 : 2.81)
      point.rotation.y = time * 1.52
      point.position.y = 3.55 + 0.32 * Math.sin(time * 2.1)
    }
  }
  function loop(now) {
    if (lost) return
    const dt = prev ? clamp((now - prev) * 0.001, 0, 0.1) : 0
    prev = now
    if (mode === 'play' || mode === 'menu') {
      time += dt
      lookTimer -= dt
      if (mode === 'play') {
        step(dt)
        if ((toastTime -= dt) <= 0) $('toast').textContent = ''
      }
      camera(dt)
      visuals()
      if (mode === 'play') hud(game, viewYaw, cam)
      r.render(scene, cam)
    }
    sfx.update(game, mode === 'play')
  }
  initialize(null)
  populate()
  loop(performance.now())
  $('start').disabled = $('free').disabled = false
  $('startText').textContent = 'Mulai misi'
  r.setAnimationLoop(loop)
}
boot().catch((e) => {
  console.error(e)
  $('desc').textContent = 'Gagal memuat kota. Pakai browser dengan WebGL 2. ' + e.message
})
