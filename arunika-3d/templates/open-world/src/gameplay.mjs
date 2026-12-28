import { session } from './session.mjs'
// Alternate pickups and deliveries. The final trip leads back to the start.
export function game(cfg, storage, emit) {
  const carrying = (q) => q.done.length % 2 === 1
  return session(cfg, storage, emit, {
    active: ({ remaining, home }) =>
      remaining().length ? remaining().slice(0, 1) : [home],
    status: ({ q }, t) =>
      (carrying(q) ? t('go') : t('light')) +
      ' · ' +
      (t('stops')[q.done.length] ?? t('finish')),
    hint: ({ q }, t) => (carrying(q) ? t('go') : t('light')),
    step({ near, mark, finish }, dt, input) {
      if (!input.use) return
      const t = near()
      if (t?.id === 'home') finish(true)
      else if (t) mark(t)
    },
  })
}
