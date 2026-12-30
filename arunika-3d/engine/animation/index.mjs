import { lipSync } from '../audio/voice.mjs'
const defaultClips = {
  idle: 'Idle',
  walk: 'Walking_A',
  run: 'Running_A',
  jump: 'Jump_Idle',
  left: 'Running_Strafe_Left',
  right: 'Running_Strafe_Right',
  back: 'Walking_Backwards',
  attack: '1H_Melee_Attack_Slice_Horizontal',
  hit: 'Hit_A',
  death: 'Death_A',
}
export function animator(
  actor,
  {
    clips = {},
    strict = false,
    events = {
      walk: [
        [0.18, 'foot'],
        [0.67, 'foot'],
      ],
      run: [
        [0.18, 'foot'],
        [0.67, 'foot'],
      ],
      attack: [[0.32, 'swing']],
    },
    emit = () => {},
  } = {},
) {
  const names = { ...defaultClips, ...clips }
  let current = '',
    elapsed = 0,
    action
  return {
    get action() { return action },
    get state() {
      return current
    },
    step(p, dt, direction = '') {
      const speed = Math.hypot(p.vx, p.vz)
      const mode =
        p.hp <= 0
          ? 'death'
          : p.hit > 0
            ? 'hit'
            : p.cool > 0.12
              ? 'attack'
              : !p.grounded
                ? 'jump'
                : speed < 0.24
                  ? 'idle'
                  : direction && actor.clips.has(names[direction])
                    ? direction
                    : speed > 5.5
                      ? 'run'
                      : 'walk'
      const rate = mode === 'run' ? speed / 6 : mode === 'walk' ? speed / 3.5 : 1
      const clip = names[mode]
      if (strict && !actor.clips.has(clip)) throw Error('Klip UAL hilang: ' + clip)
      const key = actor.clips.has(clip) ? clip : names.idle
      if (current !== mode) {
        current = mode
        elapsed = 0
        action = actor.play(key, 0.14, rate, ['attack', 'hit', 'death'].includes(mode))
      }
      action.timeScale = Math.max(0.48, rate)
      const duration = Math.max(0.001, action.getClip().duration),
        prev = elapsed
      elapsed += (dt * action.timeScale) / duration
      for (const [u, event] of events[mode] || []) {
        for (let i = Math.floor(prev); i <= Math.floor(elapsed); i++) {
          if (i > 0 && action.clampWhenFinished) break
          if (i + u > prev && i + u <= elapsed) emit(event, mode)
        }
      }
      actor.root.position.set(p.x, p.y, p.z)
      actor.root.rotation.y = p.yaw
      const previous = action.time
      actor.update(dt)
      if (strict && (action.getClip() !== actor.clips.get(clip) ||
          (!action.isRunning() && !(action.clampWhenFinished && action.time >= duration)) ||
          (dt > 0 && action.time === previous && action.time < duration)))
        throw Error('Klip UAL berhenti: ' + clip)
    },
  }
}
export function face(
  mesh,
  time,
  { blink = 'blink', emotion, amount = 0.6, cues = [], aliases = {} } = {},
) {
  const index = mesh.morphTargetDictionary,
    weights = mesh.morphTargetInfluences
  if (!index || !weights) return false
  if (index[blink] != null)
    weights[index[blink]] = Math.max(0, 1 - Math.abs((time % 4) - 0.12) * 10)
  if (index[emotion] != null) weights[index[emotion]] = amount
  return lipSync(mesh, cues, time, aliases)
}
// Sample a looping horizontal position track, accounting for wraparound.
export function rootMotion(track, duration) {
  if (!(duration > 0 && track.getValueSize() === 3)) throw Error('Perlu track posisi XYZ')
  const sampler = track.createInterpolant()
  const sample = (t) => [...sampler.evaluate(t)]
  const first = sample(0),
    end = sample(duration)
  return (a, b) => {
    const cycles = Math.floor(b / duration) - Math.floor(a / duration),
      p = sample(a % duration),
      q = sample(b % duration)
    return [0, 2].map((i) => q[i] - p[i] + cycles * (end[i] - first[i]))
  }
}
