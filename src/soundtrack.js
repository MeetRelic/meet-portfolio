// "Space City" by MintoDog, released under CC0 1.0 (public domain).
// https://opengameart.org/content/space-city
import file from './space-city.mp3'

const LEVEL = 0.6
const FADE = 700

export function createSoundtrack() {
  // Nothing downloads until the music is turned on.
  const audio = new Audio()
  audio.preload = 'none'
  audio.loop = true
  audio.volume = 0
  audio.src = file
  let wanted = false
  let frame = 0

  function fadeTo(level, done) {
    cancelAnimationFrame(frame)
    const from = audio.volume
    const start = performance.now()
    frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / FADE))
      audio.volume = from + (level - from) * progress
      if (progress < 1) frame = requestAnimationFrame(step)
      else done?.()
    })
  }

  return {
    async start() {
      wanted = true
      await audio.play()
      if (wanted) fadeTo(LEVEL)
    },
    stop() {
      wanted = false
      fadeTo(0, () => audio.pause())
    },
  }
}
