/**
 * Fireworks over water on one main-thread 2D canvas.
 *
 * Every frame starts from a full clear and trails are drawn as short strokes,
 * not left behind by fading the last frame: on iPhone that leaves smears.
 */

type Spark = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
  rgb: string
  drag: number
  gravity: number
  /** Sparks that spell something fly here, hold, then fall. */
  target?: { x: number; y: number; from: { x: number; y: number }; hold: number; phase: number }
}
type Rocket = { x: number; from: number; to: number; age: number; flight: number; palette: string[]; power: number }

/** Where the sea starts, as a share of the height. SeaSky uses it too. */
export const HORIZON = 0.72

export const PALETTES = [
  ['255,214,122', '255,244,210'],
  ['255,138,170', '255,214,226'],
  ['128,205,255', '226,245,255'],
  ['190,160,255', '255,220,250'],
  ['120,235,205', '255,240,190'],
]

const TAU = Math.PI * 2
const MAX_SPARKS = 1700

export class FireworkSky {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private sparks: Spark[] = []
  private rockets: Rocket[] = []
  private raf = 0
  private last = 0
  private w = 0
  private h = 0
  private observer: ResizeObserver

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(canvas)
    this.resize()
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = this.canvas.clientWidth
    this.h = this.canvas.clientHeight
    this.canvas.width = Math.round(this.w * dpr)
    this.canvas.height = Math.round(this.h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  /** x and y are 0–1. The shell bursts at (x, y) after `flight` seconds. */
  rocket(x: number, y: number, { flight = 0.6, power = 1, palette = PALETTES[Math.floor(Math.random() * PALETTES.length)] } = {}) {
    this.rockets.push({ x, from: HORIZON, to: y, age: 0, flight, palette, power })
    this.wake()
  }

  private burst({ x, to, palette, power }: Rocket) {
    const cx = x * this.w
    const cy = to * this.h
    const reach = Math.min(this.w, this.h) * 0.0092 * power
    const count = Math.round((this.w < 768 ? 90 : 140) * power)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU
      // most sparks near the rim, so it reads as a sphere
      const v = reach * (0.35 + 0.65 * Math.sqrt(Math.random())) * 60
      this.add({
        x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        age: 0, life: 1.3 + Math.random() * 1.1, size: 1.1 + Math.random() * 1.3,
        rgb: palette[Math.random() < 0.7 ? 0 : 1], drag: 2.1, gravity: 46,
      })
    }
  }

  /** Bursts at the centre of the word, then the sparks settle into its letters. */
  spell(word: string, y: number, hold: number) {
    const size = Math.min(this.w * 0.42, this.h * 0.32, 360)
    const probe = document.createElement('canvas')
    probe.width = Math.ceil(this.w)
    probe.height = Math.ceil(size * 1.3)
    const p = probe.getContext('2d', { willReadFrequently: true })!
    // not Playfair: its default digits drop below the line, and canvas cannot ask for the lining ones
    p.font = `700 ${size}px "Times New Roman", Tinos, serif`
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.fillText(word, probe.width / 2, probe.height / 2)
    const pixels = p.getImageData(0, 0, probe.width, probe.height).data
    const inside: [number, number][] = []
    const gap = Math.max(3, size / 34)
    for (let py = 0; py < probe.height; py += gap)
      for (let px = 0; px < probe.width; px += gap)
        if (pixels[(Math.floor(py) * probe.width + Math.floor(px)) * 4 + 3] > 128) inside.push([px, py])
    const from = { x: this.w / 2, y: y * this.h }
    for (const [px, py] of inside) {
      this.add({
        ...from, vx: 0, vy: 0, age: -Math.random() * 0.25, life: hold + 1.6, size: gap * 0.36,
        rgb: Math.random() < 0.75 ? '255,214,122' : '255,246,220', drag: 1.2, gravity: 90,
        target: {
          x: px + (Math.random() - 0.5) * gap * 0.5,
          y: from.y - probe.height / 2 + py + (Math.random() - 0.5) * gap * 0.5,
          from, hold: hold + Math.random() * 0.5, phase: Math.random() * TAU,
        },
      })
    }
    this.wake()
  }

  private add(s: Spark) {
    if (this.sparks.length < MAX_SPARKS) this.sparks.push(s)
  }

  private wake() {
    if (this.raf) return
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    const { ctx, w, h } = this
    const sea = h * HORIZON
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'

    this.rockets = this.rockets.filter((r) => {
      r.age += dt
      const t = Math.min(r.age / r.flight, 1)
      if (t === 1) {
        this.burst(r)
        return false
      }
      const at = (k: number) => (r.from + (r.to - r.from) * (1 - (1 - Math.max(k, 0)) ** 2)) * h
      this.streak(r.x * w, at(t), r.x * w + Math.sin(r.age * 30), at(t - 0.16), 2.2, '255,236,190', 0.9, sea)
      return true
    })

    this.sparks = this.sparks.filter((s) => s.age < s.life)
    for (const s of this.sparks) {
      s.age += dt
      if (s.age < 0) continue
      const g = s.target
      if (g && s.age < g.hold) {
        const k = 1 - (1 - Math.min(s.age / 0.95, 1)) ** 4
        s.x = g.from.x + (g.x - g.from.x) * k
        s.y = g.from.y + (g.y - g.from.y) * k
        const glow = 0.72 + 0.28 * Math.sin(now / 130 + g.phase)
        this.dot(s.x, s.y, s.size, s.rgb, glow, sea)
        continue
      }
      const slow = Math.exp(-s.drag * dt)
      s.vx *= slow
      s.vy = s.vy * slow + s.gravity * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      const left = g ? 1 - (s.age - g.hold) / (s.life - g.hold) : 1 - s.age / s.life
      const alpha = Math.max(0, Math.min(1, left * 1.6)) * (left < 0.4 ? 0.55 + Math.random() * 0.45 : 1)
      this.streak(s.x, s.y, s.x - s.vx * 0.075, s.y - s.vy * 0.075, s.size, s.rgb, alpha, sea)
    }
    ctx.globalCompositeOperation = 'source-over'

    if (this.sparks.length || this.rockets.length) this.raf = requestAnimationFrame(this.frame)
    else {
      ctx.clearRect(0, 0, w, h)
      this.raf = 0
    }
  }

  private streak(x: number, y: number, x2: number, y2: number, size: number, rgb: string, alpha: number, sea: number) {
    const { ctx } = this
    if (y < sea) {
      ctx.strokeStyle = `rgb(${rgb})`
      ctx.globalAlpha = alpha * 0.22
      ctx.lineWidth = size * 3.4
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.globalAlpha = alpha
      ctx.lineWidth = size
      ctx.stroke()
    }
    this.reflect(x, y, size, rgb, alpha, sea)
  }

  private dot(x: number, y: number, size: number, rgb: string, alpha: number, sea: number) {
    const { ctx } = this
    ctx.fillStyle = `rgb(${rgb})`
    ctx.globalAlpha = alpha * 0.2
    ctx.fillRect(x - size * 2, y - size * 2, size * 4, size * 4)
    ctx.globalAlpha = alpha
    ctx.beginPath()
    ctx.arc(x, y, size, 0, TAU)
    ctx.fill()
    this.reflect(x, y, size, rgb, alpha, sea)
  }

  /** A broken, flattened copy on the water. */
  private reflect(x: number, y: number, size: number, rgb: string, alpha: number, sea: number) {
    if (y >= sea) return
    const { ctx } = this
    const depth = (sea - y) * 0.38
    ctx.fillStyle = `rgb(${rgb})`
    ctx.globalAlpha = alpha * 0.26 * Math.random()
    ctx.fillRect(x - size * 2.5 + (Math.random() - 0.5) * 9, sea + depth, size * 5, 1.4)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.observer.disconnect()
  }
}
