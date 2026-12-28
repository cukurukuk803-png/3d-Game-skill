import { session, count } from './session.mjs'

export function game(cfg, storage, emit) {
  return session(cfg, storage, emit, {
    initial: () => ({ wood: 0, shelter: false }),
    valid: ({ extra: e, quest }) => count(e.wood, cfg.beacons.length) &&
      typeof e.shelter === 'boolean' && e.wood + (e.shelter ? cfg.woodCost : 0) === quest.done.length,
    active: ({ remaining, home }) => remaining().length ? remaining() : [home],
    status: ({ state }, t) => [
      t('day') + ' ' + (1 + Math.floor(state.time / cfg.daySeconds)),
      t('food') + ' ' + Math.ceil(state.player.hp),
      state.extra.shelter ? t('shelter') : t('wood') + ' ' + state.extra.wood,
    ].join(' · '),
    hint: ({ remaining, state }, t) =>
      t(remaining().length ? 'gather' : state.extra.shelter ? 'rest' : 'craft'),
    step({ state, p, near, mark, finish }, dt, input) {
      const e = state.extra
      state.hour = (7 + 24 * state.time / cfg.daySeconds) % 24
      p.hp = Math.max(0, p.hp - dt * cfg.hungerRate * (e.shelter ? 0.2 : 1))
      if (!p.hp) return finish(false)
      const target = near()
      if (input.use && target) {
        if (target.id !== 'home' && mark(target)) e.wood++
        else if (target.id === 'home' && !e.shelter && e.wood >= cfg.woodCost) {
          e.wood -= cfg.woodCost
          e.shelter = true
        } else if (target.id === 'home' && e.shelter) p.hp = cfg.hp
      }
      if (state.time >= cfg.daySeconds * cfg.nights) finish(e.shelter)
    },
  })
}
