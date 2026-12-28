import { button, translate, screen, progress, tutorial } from '../engine/ui/index.mjs'
import { equip, drink, weight } from '../systems/inventory/index.mjs'
import { learn, tree } from '../systems/character/index.mjs'
import { common } from '../data/language.mjs'
import { story } from '../data/story.mjs'
import { items, potion } from '../systems/inventory/index.mjs'
const dict = { id: { ...common.id, ...story.id }, en: { ...common.en, ...story.en } }
export const el = (id) => document.getElementById(id)
const set = (id, s) => {
  if (el(id).textContent !== s) el(id).textContent = s
}
export function ui(g, cfg, preferences, controls, command) {
  const panels = screen(document.querySelector('main')),
    settings = preferences.data,
    p = g.state.player
  const t = (k) => translate(dict, settings.language, k)
  const guide = tutorial([
    {
      id: 'move',
      done: () => g.state.time > 4 || g.state.quest.done.length,
      prompt: 'seek',
    },
    {
      id: 'view',
      done: () => g.state.time > 7 || g.state.quest.done.length,
      prompt: 'turn',
    },
  ])
  const key = (id) =>
    controls.bindings[id]?.replace('Key', '').replace('ShiftLeft', 'Shift')
  function labels() {
    document
      .querySelectorAll('[data-i18n]')
      .forEach((b) => (b.textContent = t(b.dataset.i18n)))
    for (const el of document.querySelectorAll('[data-action]'))
      el.hidden = !cfg.actions.includes(el.dataset.action)
    document.querySelector('[data-command="bag"]').hidden = !cfg.actions.includes('bag')
    const choices = el('choices')
    choices.replaceChildren()
    for (const key of Object.keys(cfg.quest.rewards ?? {}))
      button(t(key), () => g.choose(key), choices)
    const bar = el('hints')
    bar.replaceChildren()
    for (const action of cfg.actions) {
      const tag = document.createElement('span'),
        kbd = document.createElement('kbd')
      kbd.textContent =
        action === 'walk'
          ? ['up', 'left', 'down', 'right'].map(key).join('')
          : key(action)
      tag.append(kbd, t(action))
      bar.appendChild(tag)
    }
  }
  function gear() {
    const box = el('gear')
    box.replaceChildren(t('gear') + ' · ' + weight(p.bag) + ' / ' + p.bag.capacity)
    function row() {
      const r = document.createElement('div')
      r.className = 'row'
      box.appendChild(r)
      return r
    }
    const r = row()
    for (const item of Object.keys(items))
      if (items[item].slot && p.bag.stock[item])
        button(
          (Object.values(p.bag.slots).includes(item) ? '✓ ' : '') + t(item),
          () => {
            equip(p.bag, item)
            gear()
          },
          r,
        )
    button(
      t('drink') + ' × ' + (p.bag.stock[potion] || 0),
      () => {
        drink(p)
        gear()
      },
      row(),
    ).disabled = p.hp === p.maxHp || !p.bag.stock[potion]
    row().textContent =
      t('xp') + ' · ' + p.points + ' / XP ' + p.xp + ' / ' + p.level * 60
    const skills = row()
    for (const id in tree)
      button(
        (p.skills.includes(id) ? '✓ ' : '') + t(id),
        () => {
          learn(p, id)
          gear()
        },
        skills,
      ).disabled =
        p.points < 1 ||
        p.skills.includes(id) ||
        (!!tree[id].need && !p.skills.includes(tree[id].need))
  }
  let cancel = () => {}
  function options() {
    cancel()
    const box = el('settings')
    box.replaceChildren()
    for (const [k, values] of Object.entries({
      lang: ['id', 'en'],
      profile: ['auto', 'low', 'medium', 'high'],
      font: [0.85, 1, 1.25],
      volume: [0, 0.2, 0.4, 0.7, 1],
      sensitivity: [0.5, 1, 1.5, 2],
      subtitles: [true, false],
      contrast: [true, false],
    })) {
      const field = k === 'lang' ? 'language' : k
      const label = document.createElement('label'),
        input = document.createElement('select')
      for (const v of values)
        input.add(new Option(typeof v === 'boolean' ? (v ? '✓' : '—') : v, String(v)))
      input.value = String(settings[field])
      input.onchange = () => {
        settings[field] = values[input.selectedIndex]
        preferences.apply()
        labels()
        command('settings')
        if (k === 'lang') options()
      }
      label.append(t(k), input)
      box.append(label)
    }
    const group = document.createElement('details')
    const title = document.createElement('summary')
    title.textContent = t('bind')
    group.append(title)
    box.append(group)
    group.addEventListener('toggle', () => {
      if (!group.open) cancel()
    })
    for (const action in controls.bindings) {
      const label = document.createElement('label')
      label.append(t(action))
      group.append(label)
      const b = button(
        key(action),
        () => {
          cancel()
          const listener = new AbortController()
          const opts = { capture: true, signal: listener.signal }
          cancel = () => {
            listener.abort()
            b.textContent = key(action)
            cancel = () => {}
          }
          b.textContent = t('key')
          window.addEventListener('blur', cancel, opts)
          window.addEventListener('pointerdown', cancel, opts)
          window.addEventListener(
            'keydown',
            (e) => {
              e.preventDefault()
              e.stopImmediatePropagation()
              if (e.code !== 'Escape') {
                if (controls.bind(action, e.code)) {
                  preferences.apply()
                  labels()
                  set('message', '')
                } else set('message', t('conflict'))
              }
              cancel()
            },
            opts,
          )
        },
        label,
      )
      b.dataset.bind = action
    }
    button(
      t('resetKeys'),
      () => {
        controls.restore()
        preferences.apply()
        labels()
        options()
      },
      group,
    )
  }
  function show(mode) {
    cancel()
    controls.reset()
    panels.show(mode)
    if (mode === 'bag') gear()
    if (mode === 'pause') {
      set('message', '')
      options()
    }
    if (mode === 'result') {
      const reward = cfg.quest.rewards?.[g.state.quest.branch]
      set('ending', t(g.state.result))
      set(
        'reward',
        reward ? t(reward.label) : g.state.result === 'lost' ? t('retry') : cfg.title,
      )
    }
  }
  let timer = 0
  function notice(k) {
    if (['ouch', 'defeat'].includes(k) && !settings.subtitles) return
    if (panels.state === 'pause') set('message', t(k))
    else if (panels.state === 'result') set('noSave', t(k))
    else {
      set('toast', t(k))
      timer = 1.7
    }
  }
  const dots = g.targets.map(() => el('dots').appendChild(document.createElement('i')))
  labels()
  set('title', cfg.title)
  document.title = cfg.title
  document
    .querySelectorAll('[data-command]')
    .forEach((b) => (b.onclick = () => command(b.dataset.command)))
  return {
    show,
    notice,
    t,
    get mode() {
      return panels.state
    },
    draw(dt, screenPoint, yaw) {
      if ((timer -= dt) < 0) set('toast', '')
      const q = g.state.quest,
        n = q.done.length,
        goal = g.next()
      set(
        'phase',
        t('phase') +
          ' · ' +
          String(Math.floor(g.state.hour)).padStart(2, '0') +
          ':' +
          String(Math.floor(g.state.hour * 60) % 60).padStart(2, '0'),
      )
      const extra = g.status(t),
        timerText = cfg.seconds
          ? Math.max(0, Math.ceil(cfg.seconds - g.state.time)) + ' s'
          : ''
      set(
        'objective',
        [
          extra,
          n === dots.length && cfg.actions.includes('use')
            ? t('go')
            : n + '/' + dots.length + ' ' + t('objective'),
          timerText,
        ]
          .filter(Boolean)
          .join(' · '),
      )
      dots.forEach((d, i) => d.classList.toggle('lit', i < n))
      el('stats').hidden = !cfg.actions.includes('bag')
      set(
        'vitals',
        'LV ' + p.level + '     ·     ' + Math.ceil(p.hp) + ' / ' + p.maxHp + ' HP',
      )
      progress(el('hp'), p.hp, p.maxHp)
      progress(el('energy'), p.stamina, 100)
      const close = g.near(),
        tip = guide(g.state)
      const hint = g.hint(t) || (close?.id === 'home' ? t('go') : t('light'))
      set(
        'prompt',
        close && cfg.actions.includes('use')
          ? (navigator.maxTouchPoints ? t('use') : key('use')) + ' · ' + hint
          : tip && (tip !== 'turn' || cfg.surface !== 'track')
            ? t(tip).replace('{laps}', cfg.laps)
            : '',
      )
      const dx = goal.x - p.x,
        dz = goal.z - p.z,
        d = Math.hypot(dx, dz),
        target = el('target')
      const off =
        Math.abs(screenPoint.x) > 0.86 || screenPoint.z > 1 || screenPoint.y < -0.67
      target.hidden = !!close || cfg.preset === 'puzzle'
      target.style.top = (off ? 53 : Math.max(22, (1 - screenPoint.y) * 50)) + '%'
      const right = dx * Math.cos(yaw) - dz * Math.sin(yaw) > 0
      target.style.left = (off ? (right ? 89 : 11) : (screenPoint.x + 1) * 50) + '%'
      target.textContent = (off ? (right ? '▶︎ ' : '◀︎ ') : '◆ ') + Math.round(d) + ' m'
    },
  }
}
