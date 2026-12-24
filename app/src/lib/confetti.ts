/**
 * Small confetti cannon on a plain main-thread 2D canvas.
 *
 * It replaces canvas-confetti, which on iPhone left every frame on screen and
 * painted opaque white blocks around emoji shapes. That library draws in a
 * worker (OffscreenCanvas) and fills emoji through canvas patterns; this uses
 * neither, only simple paths and a full clear each frame.
 */

export type ConfettiShape = 'square' | 'circle' | 'heart' | 'snow'

export type ConfettiOptions = {
  particleCount: number
  /** Direction in degrees; 90 is straight up. */
  angle?: number
  spread?: number
  startVelocity?: number
  decay?: number
  gravity?: number
  scalar?: number
  /** Lifetime in 60 fps frames. */
  ticks?: number
  /** 0–1 viewport coordinates. */
  origin?: { x: number; y: number }
  colors: string[]
  shapes?: ConfettiShape[]
}

type Piece = {
  x: number
  y: number
  angle: number
  velocity: number
  decay: number
  gravity: number
  size: number
  color: string
  shape: ConfettiShape
  age: number
  ticks: number
  spin: number
  spinSpeed: number
  flip: number
  flipSpeed: number
}

const MAX_PIECES = 420
let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let pieces: Piece[] = []
let raf = 0
let last = 0

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

function mount() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:80'
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
}

export function resetConfetti() {
  cancelAnimationFrame(raf)
  raf = 0
  pieces = []
  canvas?.remove()
  canvas = null
  ctx = null
}

function drawPiece(c: CanvasRenderingContext2D, p: Piece) {
  const s = p.size
  c.globalAlpha = Math.max(0, 1 - p.age / p.ticks)
  c.translate(p.x, p.y)
  c.rotate(p.spin)
  c.beginPath()
  if (p.shape === 'snow') {
    // turns gently instead of flipping, so it always reads as a snowflake
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      c.moveTo(0, 0)
      c.lineTo(cos * s, sin * s)
      for (const side of [-1, 1]) {
        const b = a + side * 0.9
        c.moveTo(cos * s * 0.55, sin * s * 0.55)
        c.lineTo(cos * s * 0.55 + Math.cos(b) * s * 0.34, sin * s * 0.55 + Math.sin(b) * s * 0.34)
      }
    }
    c.strokeStyle = p.color
    c.lineWidth = Math.max(1, s * 0.13)
    c.lineCap = 'round'
    c.stroke()
    return
  }
  c.fillStyle = p.color
  if (p.shape === 'heart') {
    c.moveTo(0, s * 0.9)
    c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.7, -s * 1.2, 0, -s * 0.4)
    c.bezierCurveTo(s * 0.7, -s * 1.2, s * 1.5, -s * 0.2, 0, s * 0.9)
  } else {
    // paper tumbling in the air: squash one axis as it flips
    c.scale(1, Math.max(0.12, Math.abs(Math.cos(p.flip))))
    if (p.shape === 'circle') c.arc(0, 0, s * 0.8, 0, Math.PI * 2)
    else c.rect(-s, -s * 0.65, s * 2, s * 1.3)
  }
  c.fill()
}

function frame(now: number) {
  if (!canvas || !ctx) return
  const step = Math.min((now - last) / (1000 / 60), 3)
  last = now

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.round(canvas.clientWidth * dpr)
  const h = Math.round(canvas.clientHeight * dpr)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  const floor = h / dpr + 30
  pieces = pieces.filter((p) => p.age < p.ticks && p.y < floor)
  for (const p of pieces) {
    p.x += Math.cos(p.angle) * p.velocity * step
    p.y += (Math.sin(p.angle) * p.velocity + p.gravity) * step
    p.velocity *= p.decay ** step
    p.spin += p.spinSpeed * step
    p.flip += p.flipSpeed * step
    p.age += step
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawPiece(ctx, p)
  }

  if (pieces.length) raf = requestAnimationFrame(frame)
  else resetConfetti()
}

export function fireConfetti({
  particleCount,
  angle = 90,
  spread = 45,
  startVelocity = 45,
  decay = 0.9,
  gravity = 1,
  scalar = 1,
  ticks = 200,
  origin = { x: 0.5, y: 0.5 },
  colors,
  shapes = ['square', 'circle'],
}: ConfettiOptions) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  mount()
  const count = Math.min(particleCount, MAX_PIECES - pieces.length)
  for (let i = 0; i < count; i++) {
    const shape = pick(shapes)
    pieces.push({
      x: origin.x * window.innerWidth,
      y: origin.y * window.innerHeight,
      angle: ((-angle + (0.5 - Math.random()) * spread) * Math.PI) / 180,
      velocity: startVelocity * (0.5 + Math.random()),
      decay,
      gravity: gravity * 3,
      size: scalar * (4.2 + Math.random() * 2.2),
      color: pick(colors),
      shape,
      age: 0,
      ticks,
      spin: shape === 'heart' ? (Math.random() - 0.5) * 0.8 : Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * (shape === 'heart' ? 0.03 : 0.12),
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 0.08 + Math.random() * 0.12,
    })
  }
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
}
