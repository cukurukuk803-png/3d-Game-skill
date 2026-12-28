// Buses and reusable voice strips. AudioBufferSourceNode is single-use in Web Audio.
export function mixer(ctx, limit = 12) {
  const master = ctx.createGain(),
    buses = {},
    pool = []
  master.connect(ctx.destination)
  for (const id of ['music', 'ambience', 'voice', 'effects']) {
    const gain = ctx.createGain()
    gain.connect(master)
    buses[id] = gain
  }
  for (let i = 0; i < limit; i++) {
    const gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.connect(gain)
    pool.push({ gain, filter, node: null, stamp: 0 })
  }
  let stamp = 0
  const fade = (node, value, seconds = 0.06) =>
    node.gain.setTargetAtTime(
      Math.max(0, Math.min(value, 1)),
      ctx.currentTime,
      Math.max(0.001, seconds),
    )
  function play(
    buffer,
    bus = 'effects',
    { volume = 1, loop = false, blocked = false } = {},
  ) {
    if (!Object.hasOwn(buses, bus)) throw Error('Bus audio')
    const v =
      pool.find((v) => !v.node) || pool.reduce((a, b) => (a.stamp < b.stamp ? a : b))
    if (v.node) {
      v.node.stop()
      v.node.disconnect()
    }
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.loop = loop
    v.node = node
    v.stamp = ++stamp
    v.filter.frequency.value = blocked ? 870 : 20000
    v.gain.gain.value = volume
    v.gain.disconnect()
    v.gain.connect(buses[bus])
    node.connect(v.filter)
    node.onended = () => {
      if (v.node === node) v.node = null
    }
    node.start()
    return {
      fade: (volume, dt) => {
        if (v.node === node) fade(v.gain, volume, dt)
      },
      stop: () => {
        if (v.node === node) node.stop()
      },
    }
  }
  return {
    play,
    level: (id, x) => fade(id === 'master' ? master : buses[id], x),
    dispose() {
      for (const v of pool) {
        v.node?.stop()
        v.filter.disconnect()
        v.gain.disconnect()
      }
      master.disconnect()
    },
  }
}
export function adaptive(layers, active, seconds = 0.4) {
  for (const [name, voice] of Object.entries(layers))
    voice.fade(name === active ? 1 : 0, seconds)
}
export function timeline(events, handlers) {
  const cues = [...events].sort((a, b) => a.at - b.at)
  let index = 0,
    time = 0
  return {
    step(dt, skip = false) {
      time += dt
      while (index < cues.length && (skip || cues[index].at <= time)) {
        const e = cues[index++]
        if (!skip || e.essential) handlers[e.type]?.(e, time - e.at)
      }
    },
    get ended() {
      return index === cues.length
    },
  }
}
export { sequence } from './director.mjs'
export { voice, lipSync } from './voice.mjs'
