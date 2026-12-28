// Highest-priority eligible line wins. Conditions are data, never executable strings.
export function line(rows, { quest, rep, flags = {}, language = 'id' }) {
  const chosen = rows.find(
    (r) =>
      (!r.branch || r.branch === quest.branch) &&
      (!r.flag || flags[r.flag]) &&
      quest.done.length >= (r.count || 0) &&
      (!r.faction || (rep[r.faction] || 0) >= r.minimum),
  )
  return chosen?.[language] || chosen?.id || ''
}
// Baris dialog dapat menentukan syarat dan perubahan flag tanpa eval.
export function dialogue(nodes, flags = {}) {
  let id = 'start'
  function read() {
    if (id == null) return null
    const n = nodes[id]
    if (!n) throw Error('Invalid node ' + id)
    return { ...n, options: (n.options || []).filter((x) => !x.need || flags[x.need]) }
  }
  return {
    read,
    flags,
    choose(i) {
      const opt = read()?.options[i]
      if (!opt) return false
      if (opt.set) flags[opt.set] = true
      id = opt.next
      return true
    },
  }
}
export function barks(lines, delay = 24) {
  let time = -Infinity
  const used = new Set()
  return (event, now, busy = false) => {
    if (now - time < delay || busy) return
    const item = lines.find((x) => x.event === event && !used.has(x.id))
    if (item) {
      time = now
      used.add(item.id)
      return item.text
    }
  }
}
