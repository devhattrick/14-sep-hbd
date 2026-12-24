import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { christmas, type GiftItem } from '../../data/christmas'
import GiftMedia from './GiftMedia'

type Dot = { t: number; angle: number; r: number; size: number; color: string; twinkle: number }

const TAU = Math.PI * 2
const COLORS = {
  leaf: '70,205,150',
  mint: '170,245,215',
  gold: '255,205,105',
  red: '255,75,85',
  white: '255,250,235',
}

function buildDots(count: number): Dot[] {
  const dots: Dot[] = []
  const add = (t: number, angle: number, r: number, size: number, color: string) =>
    dots.push({ t, angle, r, size, color, twinkle: Math.random() * TAU })
  // foliage: denser near the wide base, so the cone reads as evenly filled
  for (let i = 0; i < count; i++) {
    const t = 1 - Math.sqrt(Math.random())
    add(t, Math.random() * TAU, 0.72 + Math.random() * 0.3, 2.2 + Math.random() * 2.6, Math.random() < 0.25 ? 'mint' : 'leaf')
  }
  // two garlands of gold winding to the top
  const strand = Math.round(count * 0.24)
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < strand; i++) {
      const t = i / strand
      add(t, t * TAU * 4.5 + s * Math.PI, 1.04, 4.2, 'gold')
    }
  // baubles
  for (let i = 0; i < 46; i++) {
    const t = 1 - Math.sqrt(Math.random())
    add(t * 0.94, Math.random() * TAU, 1.05, 10 + Math.random() * 5, i % 3 ? 'red' : 'white')
  }
  // ring of light on the snow
  for (let i = 0; i < count * 0.18; i++)
    add(-0.02, Math.random() * TAU, 1.12 + Math.random() * 0.55, 1.6 + Math.random() * 2, 'white')
  return dots
}

function glowSprite(rgb: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, `rgba(${rgb},.95)`)
  grad.addColorStop(0.45, `rgba(${rgb},.28)`)
  grad.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, 48, 48)
  return c
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, glow: HTMLCanvasElement) {
  ctx.drawImage(glow, x - r * 3, y - r * 3, r * 6, r * 6)
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const d = i % 2 ? r * 0.45 : r
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
  }
  ctx.closePath()
  ctx.fillStyle = '#FFF3C4'
  ctx.fill()
}

/**
 * A rotating tree made only of lights, growing from the snow up, with the
 * photos orbiting it. Photos pass behind the tree as well as in front.
 */
export default function LightTree({ onSelect }: { onSelect: (item: GiftItem) => void }) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const reduce = useReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrap || !canvas || !ctx) return

    let w = 0
    let h = 0
    let raf = 0
    const started = performance.now()
    const dots = buildDots(wrap.clientWidth < 500 ? 620 : 1000)
    const sprites = Object.fromEntries(Object.entries(COLORS).map(([k, rgb]) => [k, glowSprite(rgb)]))

    const draw = (now: number) => {
      const time = reduce ? 0 : (now - started) / 1000
      const grow = reduce ? 1 : 1 - (1 - Math.min(time / 3, 1)) ** 3
      const top = h * 0.13
      const base = h * 0.84
      const treeH = base - top
      const baseR = Math.min(w * 0.33, treeH * 0.4)
      const focal = baseR * 5
      const spin = time * 0.42

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const d of dots) {
        if (d.t > grow) continue
        const radius = baseR * (1 - d.t) * d.r
        const a = d.angle + spin
        const z = Math.sin(a) * radius
        const k = focal / (focal - z)
        const x = w / 2 + Math.cos(a) * radius * k
        const y = base - d.t * treeH + z * 0.2
        const front = (z / baseR + 1) / 2
        ctx.globalAlpha = (0.3 + front * 0.7) * (0.68 + 0.32 * Math.sin(time * 2.6 + d.twinkle))
        const s = d.size * k * (baseR / 130) * 2.1
        ctx.drawImage(sprites[d.color], x - s / 2, y - s / 2, s, s)
      }
      const pop = reduce ? 1 : Math.min(Math.max((time - 2.3) / 0.5, 0), 1)
      if (pop > 0) {
        ctx.globalAlpha = 1
        const pulse = 1 + Math.sin(time * 2.4) * 0.06
        drawStar(ctx, w / 2, top - 4, baseR * 0.13 * pop * pulse, sprites.gold)
      }
      ctx.globalCompositeOperation = 'source-over'

      const n = christmas.items.length
      const cardW = Math.min(Math.max(w * 0.19, 66), 124)
      cardRefs.current.forEach((el, i) => {
        if (!el) return
        const arrive = reduce ? 1 : Math.min(Math.max((time - 1.6 - i * 0.22) / 1, 0), 1)
        const ease = 1 - (1 - arrive) ** 3
        const t = 0.06 + (i / (n - 1)) * 0.56
        const radius = Math.min(baseR * (1 - t) + cardW * 0.62, (w - cardW) / 2)
        const a = (i / n) * TAU * 2 + time * 0.34 + (1 - ease) * 2.4
        const z = Math.sin(a) * radius
        const front = (z / radius + 1) / 2
        const scale = (0.66 + front * 0.42) * ease
        const x = w / 2 + Math.cos(a) * radius
        const y = base - t * treeH + z * 0.2
        el.style.width = `${cardW}px`
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`
        el.style.zIndex = String(z > 0 ? 20 + Math.round(front * 20) : Math.round(front * 8))
        el.style.filter = `brightness(${0.55 + front * 0.45})`
      })
      if (!reduce) raf = requestAnimationFrame(draw)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = wrap.clientWidth
      h = wrap.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce) draw(started)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(wrap)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [reduce])

  return (
    <div ref={wrapRef} className="relative isolate h-full w-full">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden />
      {christmas.items.map((item, i) => (
        <button
          key={item.src}
          ref={(el) => {
            cardRefs.current[i] = el
          }}
          type="button"
          aria-label={`ดูรูป ${item.caption}`}
          onClick={() => onSelect(item)}
          className="absolute left-0 top-0 rounded bg-[#FFFDF6] p-[3px] shadow-[0_10px_26px_-8px_rgba(0,15,20,.9)]"
          style={{ transform: 'scale(0)' }}
        >
          <GiftMedia
            item={item}
            className={`pointer-events-none block w-full rounded-sm object-cover ${item.type === 'clip' ? 'aspect-square' : 'aspect-[3/4]'}`}
          />
        </button>
      ))}
    </div>
  )
}
