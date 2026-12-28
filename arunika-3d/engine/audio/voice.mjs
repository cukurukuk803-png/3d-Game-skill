export function voice(subtitle, lang = 'id-ID') {
  let timer, track, utterance
  const speech = globalThis.speechSynthesis
  function stop() {
    clearTimeout(timer)
    if (track) {
      track.pause()
      track = null
    }
    if (utterance) {
      speech?.cancel()
      utterance = null
    }
    subtitle.textContent = ''
  }
  function say(text, { file, tts = false, duration = 0, rate = 1 } = {}) {
    stop()
    subtitle.textContent = text
    timer = setTimeout(stop, 1000 * (duration || Math.max(2.8, text.length / 13 + 0.6)))
    if (file) {
      track = new Audio(file)
      track.play().catch(() => {})
      return
    }
    if (!tts || !speech) return
    const v = speech
      .getVoices()
      .find((v) => v.localService && v.lang.toLowerCase().startsWith(lang.slice(0, 2)))
    if (!v) return
    utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.voice = v
    utterance.rate = rate
    speech.speak(utterance)
  }
  return { say, stop }
}
export function ambience(url, level = 0.48) {
  const audio = new Audio(url)
  audio.loop = true
  audio.volume = level
  return {
    async enable(v) {
      if (v) {
        try {
          await audio.play()
          return true
        } catch {
          return false
        }
      }
      audio.pause()
      return false
    },
    duck(active) {
      audio.volume = level * (active ? 0.35 : 1)
    },
  }
}
export function lipSync(mesh, cues, time, aliases) {
  if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return false
  const cue = cues.find((c) => time >= c.start && time < c.end)
  for (const [value, name] of Object.entries(aliases)) {
    const i = mesh.morphTargetDictionary[name]
    if (i != null) mesh.morphTargetInfluences[i] = cue?.value === value ? 1 : 0
  }
  return true
}
