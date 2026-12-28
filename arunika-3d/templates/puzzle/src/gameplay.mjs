import { session, count } from './session.mjs'
export function game(cfg, storage, emit) {
  const correct = (i) => 'b' + (cfg.sequence[i] - 1)
  return session(cfg, storage, emit, {
    initial: () => ({ chances: cfg.mistakes }),
    valid: (s) =>
      count(s.extra.chances, cfg.mistakes) &&
      s.extra.chances > 0 &&
      s.quest.done.every((v, i) => v === correct(i)),
    active: ({ remaining }) => remaining(),
    status: ({ state, q }, t) =>
      cfg.sequence.slice(q.done.length).join(' → ') +
      ' · ' +
      t('mistakes') +
      ' ' +
      state.extra.chances,
    step({ near, q, state, mark, finish, emit }, dt, input) {
      if (!input.use) return
      const tile = near()
      if (!tile) return
      if (tile.id !== correct(q.done.length)) {
        emit('wrong')
        if (--state.extra.chances === 0) finish(false)
      } else if (mark(tile) && q.done.length === cfg.sequence.length) finish(true)
    },
  })
}
