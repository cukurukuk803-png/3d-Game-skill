export const defaults = {
  left: 'KeyA',
  right: 'KeyD',
  up: 'KeyW',
  down: 'KeyS',
  jump: 'Space',
  sprint: 'ShiftLeft',
  use: 'KeyE',
  attack: 'KeyF',
  pause: 'Escape',
  bag: 'KeyI',
  save: 'KeyK',
}
const arrows = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
}
export function controls(canvas, stick, settings) {
  const keys = new Set(),
    touch = new Map(),
    edge = new Set(),
    padHeld = new Set()
  const listeners = new AbortController(),
    opt = { signal: listeners.signal }
  let drag,
    turn = 0,
    joy = null,
    x = 0,
    z = 0
  const bindings = { ...defaults }
  const allowed = (code) =>
    typeof code === 'string' &&
    /^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight|Escape|Enter)$/.test(code)
  const saved = settings.bindings
  if (
    saved &&
    Object.keys(defaults).every((k) => allowed(saved[k])) &&
    new Set(Object.keys(defaults).map((k) => saved[k])).size ===
      Object.keys(defaults).length
  ) {
    for (const k in defaults) bindings[k] = saved[k]
  }
  function bind(action, code) {
    if (!Object.hasOwn(defaults, action) || !allowed(code)) return false
    if (code === 'Escape' && action !== 'pause') return false
    const other = Object.keys(bindings).find((k) => bindings[k] === code)
    if (other && other !== action) return false
    bindings[action] = code
    settings.bindings = { ...bindings }
    reset()
    return true
  }
  function center() {
    joy = null
    x = z = 0
    stick.firstElementChild.style.transform = ''
  }
  function reset() {
    keys.clear()
    edge.clear()
    touch.clear()
    padHeld.clear()
    center()
    drag = null
    turn = 0
  }
  window.addEventListener('blur', reset, opt)
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
      )
        return
      const k = Object.keys(bindings).find(
        (k) => bindings[k] === e.code || arrows[k] === e.code,
      )
      if (k) {
        e.preventDefault()
        if (!e.repeat) {
          keys.add(k)
          edge.add(k)
        }
      }
    },
    opt,
  )
  window.addEventListener(
    'keyup',
    (e) => {
      for (const k in bindings)
        if (bindings[k] === e.code || arrows[k] === e.code) keys.delete(k)
    },
    opt,
  )
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      canvas.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX }
    },
    opt,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (drag?.id === e.pointerId) {
        turn += (e.clientX - drag.x) * 0.006 * settings.sensitivity
        drag.x = e.clientX
      }
    },
    opt,
  )
  canvas.addEventListener('lostpointercapture', () => (drag = null), opt)
  for (const el of document.querySelectorAll('[data-action]')) {
    el.addEventListener(
      'pointerdown',
      (e) => {
        const k = el.dataset.action
        el.setPointerCapture(e.pointerId)
        touch.set(e.pointerId, k)
        edge.add(k)
      },
      opt,
    )
    el.addEventListener('lostpointercapture', (e) => touch.delete(e.pointerId), opt)
  }
  function steer(e) {
    if (joy !== e.pointerId) return
    const b = stick.getBoundingClientRect(),
      u = (e.clientX - b.left - b.width / 2) / 35,
      v = (e.clientY - b.top - b.height / 2) / 35
    const d = Math.max(1, Math.hypot(u, v))
    x = u / d
    z = v / d
    stick.firstElementChild.style.transform =
      'translate(' + x * 32 + 'px,' + z * 32 + 'px)'
  }
  stick.addEventListener(
    'pointerdown',
    (e) => {
      joy = e.pointerId
      stick.setPointerCapture(joy)
      steer(e)
    },
    opt,
  )
  stick.addEventListener('pointermove', steer, opt)
  stick.addEventListener('lostpointercapture', center, opt)
  function read() {
    let pad
    try {
      pad = navigator.getGamepads?.()[0]
    } catch {}
    const axis = (i) => (Math.abs(pad?.axes[i] || 0) > 0.16 ? pad.axes[i] : 0)
    for (const [k, i] of Object.entries({
      jump: 0,
      use: 2,
      attack: 1,
      sprint: 5,
      bag: 3,
      pause: 9,
    })) {
      if (pad?.buttons[i]?.pressed) {
        if (!padHeld.has(k)) edge.add(k)
        padHeld.add(k)
      } else padHeld.delete(k)
    }
    const held = (k) =>
      Number(keys.has(k) || padHeld.has(k) || [...touch.values()].includes(k))
    const data = {
      ...Object.fromEntries([...edge].map((k) => [k, true])),
      x: held('right') - held('left') + x + axis(0),
      z: held('down') - held('up') + z + axis(1),
      sprint: !!held('sprint'),
      turn: turn + axis(2) * settings.sensitivity * 0.04,
    }
    edge.clear()
    turn = 0
    return data
  }
  function restore() {
    Object.assign(bindings, defaults)
    settings.bindings = { ...defaults }
    reset()
  }
  return { read, bind, bindings, restore, reset, dispose: () => listeners.abort() }
}
