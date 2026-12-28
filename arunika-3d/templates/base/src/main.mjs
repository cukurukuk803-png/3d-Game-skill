import { config } from '../data/config.mjs'
import { controls } from '../engine/input/index.mjs'
import { settings } from '../engine/ui/index.mjs'
import { mixer } from '../engine/audio/index.mjs'
import { scenes } from '../engine/scenes/index.mjs'
import { fixedStep } from './physics.mjs'
import { game } from './gameplay.mjs'
import { display } from './rendering.mjs'
import { ui, el } from './ui.mjs'
async function boot() {
  const manager = scenes(),
    storage = {
      getItem: (k) => localStorage.getItem(k),
      setItem: (k, v) => localStorage.setItem(k, v),
      removeItem: (k) => localStorage.removeItem(k),
    }
  const pref = settings('arunika/settings/' + config.projectId, storage)
  pref.apply()
  const canvas = el('world'),
    input = controls(canvas, el('stick'), pref.data)
  let sound,
    foot = 0,
    graphics
  const buffers = new Map()
  function levels() {
    sound?.level('master', pref.data.volume)
    for (const bus of ['music', 'effects', 'voice']) sound?.level(bus, pref.data[bus])
  }
  function enable() {
    if (sound || !window.AudioContext) return
    const ctx = new AudioContext()
    ctx.resume().catch(() => {})
    sound = mixer(ctx, 6)
    levels()
    for (const [id, path] of Object.entries(config.effects)) {
      if (!id.startsWith('sfx_')) continue
      const url = window.ASSETS?.[id] ?? path
      fetch(url)
        .then((r) => {
          if (!r.ok) throw Error(id)
          return r.arrayBuffer()
        })
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((buffer) => buffers.set(id.slice(4), buffer))
        .catch(() => console.warn('Audio unavailable', id))
    }
  }
  window.addEventListener('pointerdown', enable, { once: true })
  window.addEventListener('keydown', enable, { once: true })
  function event(k) {
    if (k === 'light' || k === 'swing') graphics?.burst()
    const buffer =
      buffers.get(k === 'foot' && foot++ % 2 ? 'foot_alt' : k) ?? buffers.get(k)
    if (buffer)
      sound?.play(buffer, 'effects', {
        blocked: k === 'foot',
        volume: k === 'foot' ? 0.3 : 0.7,
      })
    if (['dialogue', 'result'].includes(k)) view.show(k)
    else if (['defeat', 'ouch', 'checkpoint', 'wrong', 'fail'].includes(k)) view.notice(k)
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) event('click')
  })
  const g = game(config, storage, event)
  let prior = 'pause',
    resetting = false,
    elapsed = 0,
    ready = false,
    lost = false
  function auto() {
    if (ready && !resetting && !g.state.result && g.state.time > 0) {
      if (!g.save()) view.notice('fail')
      elapsed = 0
    }
  }
  function command(k) {
    if (k === 'reload') {
      location.reload()
      return
    }
    if (k === 'restart') {
      prior = view.mode
      view.show('confirm')
      return
    }
    if (k === 'cancel') {
      view.show(prior)
      return
    }
    if (k === 'erase') {
      if (view.mode !== 'confirm') return
      resetting = true
      if (!g.clear()) {
        resetting = false
        view.show(prior)
        view.notice('fail')
        return
      }
      location.reload()
      return
    }
    if (k === 'settings') {
      levels()
      return
    }
    if (k === 'save') {
      view.notice(g.save() ? 'ok' : 'fail')
      return
    }
    if (k === 'load') {
      if (!g.load()) view.notice('fail')
      else {
        elapsed = 0
        view.show('play')
        view.notice('saved')
      }
      return
    }
    view.show(k)
  }
  const view = ui(g, config, pref, input, command)
  const resumed = g.load()
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    auto()
    lost = true
    view.show('context')
    el('graphicsMessage').textContent = view.t('context')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    view.show('context')
    el('graphicsMessage').textContent = view.t('restored')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      auto()
      if (view.mode === 'play') view.show('pause')
    }
  })
  addEventListener('pagehide', auto)
  await manager.switch(async () => ({
    graphics: await display(
      canvas,
      g,
      config,
      pref.data,
      (n) => (el('loading').value = n),
      event,
    ),
    step: g.step,
    dispose() {
      this.graphics.dispose()
    },
  }))
  graphics = manager.active.graphics
  ready = true
  if (!lost) {
    view.show('play')
    if (resumed) view.notice('saved')
  }
  let last = 0,
    yaw = 0,
    pitch = 0,
    pending = {}
  const tick = fixedStep((dt) => {
    if (view.mode !== 'play') return
    manager.step(dt, pending)
    pending.jump = pending.use = pending.attack = false
  })
  function loop(now) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016
    last = now
    const a = input.read()
    if (a.pause && view.mode === 'confirm') command('cancel')
    else if (a.pause && ['pause', 'bag', 'play'].includes(view.mode))
      command(view.mode === 'play' ? 'pause' : 'play')
    else if (
      config.actions.includes('bag') &&
      a.bag &&
      ['play', 'bag'].includes(view.mode)
    )
      command(view.mode === 'bag' ? 'play' : 'bag')
    if (view.mode === 'play') {
      if (a.save) command('save')
      if (config.surface !== 'track') yaw += a.turn
      pitch = Math.max(-2, Math.min(2, pitch + a.tilt))
      if ((elapsed += dt) >= 15) auto()
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      const rotated =
        config.surface === 'track'
          ? a
          : { ...a, x: a.x * c + a.z * s, z: a.z * c - a.x * s }
      if (config.camera === 'first' && config.surface !== 'track') rotated.aim = yaw + Math.PI
      // Keep edges across render frames that do not run a simulation step.
      for (const key of ['jump', 'use', 'attack']) if (pending[key]) rotated[key] = true
      pending = { ...rotated }
      tick(dt)
      if (config.surface === 'track') yaw = Math.PI - g.state.player.yaw
      const pos = manager.active.graphics.frame(dt, yaw, pitch)
      view.draw(dt, pos, yaw)
    } else pending = {}
    requestAnimationFrame(loop)
  }
  window.addEventListener('blur', () => {
    if (view.mode === 'play') view.show('pause')
  })
  requestAnimationFrame(loop)
}
boot().catch((e) => {
  console.error(e)
  el('loadingText').textContent =
    'Pemuatan gagal. Periksa WebGL 2 dan berkas aset. ' + e.message.slice(0, 100)
})
