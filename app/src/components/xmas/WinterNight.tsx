import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { seededRandoms } from '../../lib/hooks'

const r = seededRandoms(400, 11)

/** One pine silhouette standing on (x, y). */
function pine(x: number, y: number, h: number) {
  const w = h * 0.42
  const tier = (top: number, bottom: number, half: number) =>
    `M${x} ${y - h * top}L${x + half} ${y - h * bottom}L${x - half} ${y - h * bottom}Z`
  return tier(1, 0.62, w * 0.28) + tier(0.78, 0.34, w * 0.4) + tier(0.52, 0.06, w * 0.52)
}

const farPines = Array.from({ length: 34 }, (_, i) =>
  pine(i * 44 + r[i] * 26, 262 - Math.sin(i * 0.5) * 16, 52 + r[i + 40] * 46),
).join('')
const nearPines = Array.from({ length: 22 }, (_, i) => {
  const x = i * 68 + r[i + 90] * 34
  // leave a clearing in the middle for the gift
  const edge = Math.abs(x - 720) / 720
  return edge < 0.2 ? '' : pine(x, 330 - edge * 22, 70 + edge * 120 + r[i + 130] * 30)
}).join('')

/** Sky, moon, aurora, pine forest and drifting snow. Fills its parent. */
export default function WinterNight({ moon = true }: { moon?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #04141C 0%, #07272E 38%, #0E4343 70%, #2C6A62 100%)',
        }}
      />
      <div className="xmas-aurora absolute -inset-x-1/4 top-0 h-2/3" />
      <div
        className={`transition-opacity duration-1000 ${moon ? '' : 'opacity-0'} absolute right-[9%] top-[29%] h-14 w-14 rounded-full sm:top-[13%] sm:h-20 sm:w-20`}
        style={{
          background: 'radial-gradient(circle at 38% 36%, #FFFDF2, #F6E9C4 70%)',
          boxShadow: '0 0 50px 14px rgba(255,240,200,.32), 0 0 150px 60px rgba(255,240,200,.13)',
        }}
      />
      <svg
        className="absolute inset-x-0 bottom-0 h-[44%] min-h-[260px] w-full"
        viewBox="0 0 1440 400"
        preserveAspectRatio="xMidYMax slice"
      >
        <path d={farPines} fill="#0C3A3C" />
        <path d="M0 262Q360 226 720 258T1440 246V400H0Z" fill="#1B5552" />
        <path d={nearPines} fill="#06262A" />
        <path d="M0 322Q360 286 760 322T1440 306V400H0Z" fill="#CFE3E4" />
        <path d="M0 352Q420 318 840 350T1440 338V400H0Z" fill="#F4F9FA" />
      </svg>
      <Snow />
    </div>
  )
}

/** Three depths of snow pushed around by a slow, wandering breeze. */
function Snow() {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let w = 0
    let h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const flakes = Array.from({ length: w < 768 ? 90 : 190 }, () => {
      const depth = Math.random()
      return {
        x: Math.random(),
        y: Math.random(),
        size: 0.7 + depth * depth * 3.2,
        speed: 0.028 + depth * 0.075,
        phase: Math.random() * 6.28,
        alpha: 0.35 + depth * 0.55,
      }
    })

    let raf = 0
    let last = performance.now()
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const breeze = Math.sin(now / 5200) * 0.022 + Math.sin(now / 1900) * 0.008
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'
      for (const f of flakes) {
        f.y += f.speed * dt
        f.x += (breeze * f.size * 0.5 + Math.sin(now / 1100 + f.phase) * 0.006) * dt
        if (f.y > 1.02) {
          f.y = -0.02
          f.x = Math.random()
        }
        f.x = (f.x + 1) % 1
        ctx.globalAlpha = f.alpha
        ctx.beginPath()
        ctx.arc(f.x * w, f.y * h, f.size, 0, 6.2832)
        ctx.fill()
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [reduce])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}
