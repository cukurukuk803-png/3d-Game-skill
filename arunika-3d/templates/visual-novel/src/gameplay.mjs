import { session } from './session.mjs'

export function game(cfg, storage, emit) {
  const pages = cfg.dialogue
  const validPage = i => Number.isInteger(i) && i >= 0 && i < pages.length
  // Forward branches guarantee that every sequence reaches an ending.
  if (!pages.length || pages.some(({ text, choices }, i) =>
    !text || choices.length !== 2 || choices.some(([label, to]) =>
      !label || !(['win', 'lost'].includes(to) || validPage(to) && to > i))))
    throw Error('Cabang cerita tidak sah')
  function choose({ state, finish, emit }, index) {
    const e = state.extra, choice = pages[e.page].choices[index]
    if (!choice) return false
    const to = choice[1]
    if (validPage(to)) {
      e.history.push(e.page)
      e.page = to
      emit('light')
    } else finish(to === 'win')
    return true
  }
  return session(cfg, storage, emit, {
    initial: () => ({ page: 0, history: [] }),
    valid: ({ extra: { page, history } }) =>
      validPage(page) && Array.isArray(history) && (history[0] ?? page) === 0 &&
      history.every((id, i) => validPage(id) &&
        pages[id].choices.some(([, to]) => to === (history[i + 1] ?? page))),
    active: () => [],
    drive() {},
    choose,
    step(ctx, dt, input) {
      if (input.use || input.attack) choose(ctx, input.use ? 0 : 1)
    },
  })
}
