/**
 * A tiny music box, synthesised in the browser. Christmas: "Jingle Bells" (1857)
 * then "We Wish You a Merry Christmas" (traditional). New Year: "Auld Lang Syne"
 * (traditional). All are in the public domain, and nothing has to be downloaded.
 */

type Note = [midi: number, beats: number]
export type Tune = { beat: number; bar: number; melody: Note[]; bass: number[] }

const jingle: Tune = {
  beat: 0.31,
  bar: 4,
  melody: [
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
    [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
    [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
  ],
  // one chord root per bar
  bass: [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48],
}

const wish: Tune = {
  beat: 0.36,
  bar: 3,
  melody: [
    [0, 2], [67, 1],
    [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1],
    [74, 1], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1], [67, 1],
    [76, 1], [76, 0.5], [77, 0.5], [76, 0.5], [74, 0.5], [72, 1], [69, 1], [67, 0.5], [67, 0.5],
    [69, 1], [74, 1], [71, 1], [72, 3],
  ],
  bass: [0, 48, 53, 50, 55, 52, 57, 53, 48],
}

const auldLangSyne: Tune = {
  beat: 0.52,
  bar: 4,
  melody: [
    [0, 3], [67, 1],
    [72, 1.5], [72, 0.5], [72, 1], [76, 1], [74, 1.5], [72, 0.5], [74, 1], [76, 1],
    [72, 1.5], [72, 0.5], [76, 1], [79, 1], [81, 3], [81, 1],
    [79, 1.5], [76, 0.5], [76, 1], [72, 1], [74, 1.5], [72, 0.5], [74, 1], [76, 1],
    [72, 1.5], [69, 0.5], [69, 1], [67, 1], [72, 3], [81, 1],
    [79, 1.5], [76, 0.5], [76, 1], [72, 1], [74, 1.5], [72, 0.5], [74, 1], [81, 1],
    [79, 1.5], [76, 0.5], [76, 1], [79, 1], [81, 3], [84, 1],
    [79, 1.5], [76, 0.5], [76, 1], [72, 1], [74, 1.5], [72, 0.5], [74, 1], [76, 1],
    [72, 1.5], [69, 0.5], [69, 1], [67, 1], [72, 4],
  ],
  bass: [0, 48, 55, 48, 53, 48, 55, 53, 48, 48, 55, 48, 53, 48, 55, 53, 48],
}

export const christmasTunes = [jingle, wish, wish]
export const newYearTunes = [auldLangSyne]

type Scheduled = { at: number; midi: number; gain: number; decay: number }

function buildLoop(tunes: Tune[]) {
  const notes: Scheduled[] = []
  let offset = 0
  for (const tune of tunes) {
    let t = offset
    for (const [midi, beats] of tune.melody) {
      if (midi) notes.push({ at: t, midi, gain: 0.3, decay: 1.5 })
      t += beats * tune.beat
    }
    tune.bass.forEach((root, bar) => {
      if (!root) return
      const start = offset + bar * tune.bar * tune.beat
      const minor = root === 50 || root === 52 || root === 57
      const chord = [0, minor ? 15 : 16, 7]
      for (let b = 0; b < tune.bar; b++) {
        const midi = root + 12 + chord[b === 0 ? 0 : b % 2 ? 2 : 1] - (b ? 0 : 12)
        notes.push({ at: start + b * tune.beat, midi, gain: b ? 0.07 : 0.14, decay: 1 })
      }
    })
    offset = t
  }
  return { notes: notes.sort((a, b) => a.at - b.at), length: offset + 0.6 }
}

export class MusicBox {
  private ctx = new AudioContext()
  private out: GainNode
  private timer = 0
  private tunes: Tune[]

  /** Must be constructed inside a tap/click, or the browser keeps it silent. */
  constructor(volume: number, tunes: Tune[]) {
    this.tunes = tunes
    this.out = this.ctx.createGain()
    this.out.gain.value = volume
    this.out.connect(this.ctx.destination)

    // a short echo gives it the "wooden box in a quiet room" feel
    const delay = this.ctx.createDelay(1)
    delay.delayTime.value = 0.23
    const feedback = this.ctx.createGain()
    feedback.gain.value = 0.26
    this.out.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    feedback.connect(this.ctx.destination)
    void this.ctx.resume()
  }

  /** Rising sparkle for the moment the lid flies off. */
  chime(delay = 0) {
    const start = this.ctx.currentTime + delay
    ;[72, 76, 79, 84, 88, 91, 96].forEach((m, i) => this.pluck(m, start + i * 0.07, 0.2, 1.8))
  }

  /** One clock-like tick, for a countdown. */
  tick(delay = 0) {
    this.pluck(84, this.ctx.currentTime + delay, 0.26, 0.5)
  }

  /** A firework going off some way out over the water. */
  boom(delay = 0, gain = 0.5) {
    if (this.ctx.state === 'closed') return
    const at = this.ctx.currentTime + delay
    const length = 1.3
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = this.ctx.createBufferSource()
    noise.buffer = buffer
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(900, at)
    filter.frequency.exponentialRampToValueAtTime(70, at + length)
    const env = this.ctx.createGain()
    env.gain.setValueAtTime(0.0001, at)
    env.gain.exponentialRampToValueAtTime(gain, at + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, at + length)
    noise.connect(filter)
    filter.connect(env)
    // straight to the speakers: the music box echo would turn it to mud
    env.connect(this.ctx.destination)
    noise.start(at)
  }

  /** Queues notes just ahead of the audio clock, so suspend/resume stays in time. */
  start(delay = 0) {
    if (this.timer) return
    const { notes, length } = buildLoop(this.tunes)
    let loopStart = this.ctx.currentTime + delay
    let i = 0
    const pump = () => {
      while (loopStart + notes[i].at < this.ctx.currentTime + 0.4) {
        const n = notes[i]
        this.pluck(n.midi, loopStart + n.at, n.gain, n.decay)
        if (++i === notes.length) {
          i = 0
          loopStart += length
        }
      }
    }
    this.timer = window.setInterval(pump, 120)
  }

  pause() {
    void this.ctx.suspend()
  }

  resume() {
    void this.ctx.resume()
  }

  destroy() {
    window.clearInterval(this.timer)
    if (this.ctx.state !== 'closed') void this.ctx.close()
  }

  private pluck(midi: number, when: number, gain: number, decay: number) {
    const at = Math.max(when, this.ctx.currentTime)
    const freq = 440 * 2 ** ((midi - 69) / 12)
    // struck metal tine: a pure tone plus a quick, slightly sharp overtone
    const partials = [
      [1, 1, 1],
      [3.01, 0.28, 0.35],
      [5.4, 0.1, 0.12],
    ]
    for (const [ratio, level, length] of partials) {
      const osc = this.ctx.createOscillator()
      const env = this.ctx.createGain()
      osc.frequency.value = freq * ratio
      env.gain.setValueAtTime(0.0001, at)
      env.gain.exponentialRampToValueAtTime(gain * level, at + 0.005)
      env.gain.exponentialRampToValueAtTime(0.0001, at + decay * length)
      osc.connect(env)
      env.connect(this.out)
      osc.start(at)
      osc.stop(at + decay * length + 0.05)
    }
  }
}
