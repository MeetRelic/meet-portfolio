// An original synthwave loop, written for this site and played live by the
// browser. There is no recording or sample, so there is nothing to license.
const TEMPO = 92
const SIXTEENTH = 60 / TEMPO / 4
export const BAR = SIXTEENTH * 16
export const BARS = 8

// One entry per bar: bass note, then the chord (MIDI note numbers).
const progression = [
  [40, [64, 67, 71, 74]], [40, [64, 67, 71, 78]], [36, [64, 67, 71, 72]], [36, [62, 67, 71, 76]],
  [45, [64, 69, 72, 76]], [45, [64, 67, 72, 79]], [47, [62, 66, 71, 74]], [38, [62, 66, 69, 78]],
]
const arpeggio = [0, 2, 1, 3, 2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 3]
// Lead line: bar, sixteenth, note, length in sixteenths.
const lead = [[4, 0, 83, 6], [4, 8, 81, 3], [4, 12, 79, 4], [5, 2, 76, 10], [6, 0, 78, 6], [6, 8, 79, 3], [6, 12, 81, 4], [7, 2, 78, 5], [7, 8, 74, 8]]

const pitch = (note) => 440 * 2 ** ((note - 69) / 12)

export function createMixer(context) {
  const output = context.createGain()
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.ratio.value = 6
  output.connect(limiter).connect(context.destination)

  const echo = context.createDelay(1)
  echo.delayTime.value = SIXTEENTH * 3
  const feedback = context.createGain()
  feedback.gain.value = 0.36
  const wet = context.createGain()
  wet.gain.value = 0.3
  echo.connect(feedback).connect(echo)
  echo.connect(wet).connect(output)

  const noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
  return { context, output, echo, noise }
}

function tone({ context, output, echo }, { type, note, at, length, level, attack = 0.005, cutoff = 4000, sweep = cutoff, detune = 0, send = false }) {
  const source = context.createOscillator()
  source.type = type
  source.frequency.value = pitch(note)
  source.detune.value = detune
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(cutoff, at)
  filter.frequency.exponentialRampToValueAtTime(sweep, at + length)
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(level, at + attack)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(envelope).connect(output)
  if (send) envelope.connect(echo)
  source.start(at)
  source.stop(at + length + 0.02)
}

function kick({ context, output }, at) {
  const source = context.createOscillator()
  const envelope = context.createGain()
  source.frequency.setValueAtTime(130, at)
  source.frequency.exponentialRampToValueAtTime(44, at + 0.13)
  envelope.gain.setValueAtTime(0.55, at)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.3)
  source.connect(envelope).connect(output)
  source.start(at)
  source.stop(at + 0.32)
}

function hiss({ context, output, noise }, at, { type, frequency, level, length }) {
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const envelope = context.createGain()
  source.buffer = noise
  filter.type = type
  filter.frequency.value = frequency
  envelope.gain.setValueAtTime(level, at)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(filter).connect(envelope).connect(output)
  source.start(at)
  source.stop(at + length)
}

export function scheduleBar(mixer, number, start) {
  const bar = number % BARS
  const [bass, chord] = progression[bar]
  chord.forEach((note) => [-7, 7].forEach((detune) => tone(mixer, { type: 'sawtooth', note: note - 12, at: start, length: BAR * 1.05, level: 0.022, attack: 0.5, cutoff: 500, sweep: 1500, detune })))
  for (let i = 0; i < 16; i += 1) {
    const at = start + i * SIXTEENTH
    if (i % 2 === 0) tone(mixer, { type: 'sawtooth', note: bass + (i % 8 === 6 ? 12 : 0), at, length: SIXTEENTH * 1.7, level: 0.2, cutoff: 900, sweep: 180 })
    tone(mixer, { type: 'square', note: chord[arpeggio[i]], at, length: SIXTEENTH * 1.4, level: 0.028, cutoff: 2600, sweep: 700, send: true })
    if (i % 4 === 2) hiss(mixer, at, { type: 'highpass', frequency: 8000, level: 0.045, length: 0.05 })
  }
  ;[0, 8].forEach((i) => kick(mixer, start + i * SIXTEENTH))
  ;[4, 12].forEach((i) => hiss(mixer, start + i * SIXTEENTH, { type: 'bandpass', frequency: 1700, level: 0.24, length: 0.2 }))
  lead.filter(([leadBar]) => leadBar === bar).forEach(([, i, note, length]) => tone(mixer, { type: 'triangle', note, at: start + i * SIXTEENTH, length: length * SIXTEENTH * 1.2, level: 0.12, attack: 0.03, send: true }))
}

export function createSoundtrack() {
  let mixer = null
  let timer = 0
  let next = 0
  let bar = 0
  let wanted = false

  // Queue a few bars ahead, so slowed timers in the background leave no gaps.
  function fill() {
    while (next < mixer.context.currentTime + BAR * 1.5) {
      scheduleBar(mixer, bar, next)
      bar += 1
      next += BAR
    }
  }

  return {
    async start() {
      wanted = true
      if (!mixer) {
        mixer = createMixer(new AudioContext())
        mixer.output.gain.value = 0
        next = mixer.context.currentTime + 0.1
      }
      await mixer.context.resume()
      if (!wanted) return
      const now = mixer.context.currentTime
      next = Math.max(next, now + 0.05)
      mixer.output.gain.cancelScheduledValues(now)
      mixer.output.gain.setTargetAtTime(0.5, now, 0.4)
      clearInterval(timer)
      fill()
      timer = setInterval(fill, 500)
    },
    stop() {
      wanted = false
      if (!mixer) return
      clearInterval(timer)
      const now = mixer.context.currentTime
      mixer.output.gain.cancelScheduledValues(now)
      mixer.output.gain.setTargetAtTime(0, now, 0.12)
      setTimeout(() => { if (!wanted) mixer.context.suspend() }, 700)
    },
    get running() { return mixer?.context.state === 'running' && wanted },
  }
}
