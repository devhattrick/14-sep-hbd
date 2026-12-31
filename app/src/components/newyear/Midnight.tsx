import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { newyear } from '../../data/newyear'
import { FireworkSky, PALETTES } from '../../lib/fireworkSky'
import MomentMedia from './MomentMedia'

type Phase = 'ready' | 'counting' | 'midnight' | 'show'
type Props = {
  /** Runs inside the tap, so sound is allowed to start. */
  onStart: () => void
  onBoom: (gain?: number) => void
  onDone: () => void
}

const { items, countFrom, finale, name, oldYear, start, show, year } = newyear
const MIDNIGHT = 6200
const FLIGHT = 600
/** Cards left on the pile under the newest one. */
const PILE = 4
const tilt = (i: number) => (i % 2 ? 1 : -1) * (2 + ((i * 7) % 5))

/** Countdown → 2027 in sparks → one firework for every photo and clip. */
export default function Midnight({ onStart, onBoom, onDone }: Props) {
  const reduce = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const sky = useRef<FireworkSky | null>(null)
  const [phase, setPhase] = useState<Phase>('ready')
  const [count, setCount] = useState(countFrom)
  /** How many moments have come out of the sky so far. */
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const s = new FireworkSky(canvasRef.current!)
    sky.current = s
    return () => {
      s.destroy()
      sky.current = null
    }
  }, [])

  const begin = useCallback(() => {
    onStart()
    if (reduce) onDone()
    else setPhase('counting')
  }, [onStart, onDone, reduce])

  useEffect(() => {
    if (phase !== 'counting') return
    const id = window.setTimeout(() => {
      if (count > 1) setCount(count - 1)
      else setPhase('midnight')
    }, 1000)
    return () => window.clearTimeout(id)
  }, [phase, count])

  useEffect(() => {
    if (phase !== 'midnight') return
    const ids: number[] = []
    const at = (ms: number, run: () => void) => ids.push(window.setTimeout(run, ms))
    sky.current?.spell(year, 0.37, 4.6)
    onBoom(0.8)
    // the salvo stays to the sides and above, so the year stays readable
    const shots: [ms: number, x: number, y: number, power: number][] = [
      [100, 0.14, 0.2, 1.1], [250, 0.86, 0.18, 1.1], [900, 0.5, 0.12, 1], [1500, 0.2, 0.56, 0.8],
      [1750, 0.82, 0.55, 0.8], [2500, 0.12, 0.17, 1], [2800, 0.88, 0.15, 1], [3500, 0.32, 0.13, 1.1],
      [3750, 0.7, 0.12, 1.1], [4500, 0.18, 0.42, 1.2], [4650, 0.82, 0.42, 1.2], [4800, 0.5, 0.28, 1.4],
    ]
    shots.forEach(([ms, x, y, power], i) => {
      at(ms, () => sky.current?.rocket(x, y, { power, palette: PALETTES[i % PALETTES.length] }))
      at(ms + FLIGHT, () => onBoom(0.25 + power * 0.2))
    })
    at(MIDNIGHT, () => setPhase('show'))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [phase, onBoom])

  /* One rocket, one burst, one moment; the next rocket waits until it has been seen. */
  useEffect(() => {
    if (phase !== 'show') return
    const seen = shown === 0 ? 0 : items[shown - 1].type === 'clip' ? 2900 : 1700
    if (shown === items.length) {
      const id = window.setTimeout(onDone, seen + 700)
      return () => window.clearTimeout(id)
    }
    const launch = window.setTimeout(() => {
      sky.current?.rocket(0.5, 0.4, { flight: FLIGHT / 1000, power: 2.4, palette: PALETTES[shown % PALETTES.length] })
    }, seen)
    const bloom = window.setTimeout(() => {
      onBoom(0.45)
      setShown(shown + 1)
    }, seen + FLIGHT)
    return () => {
      window.clearTimeout(launch)
      window.clearTimeout(bloom)
    }
  }, [phase, shown, onBoom, onDone])

  // the next card is already in the page, hidden, so its clip has time to load
  const first = Math.max(0, shown - PILE)
  const pile = phase === 'show' || phase === 'midnight' ? items.slice(first, shown + 1) : []

  return (
    <motion.section
      className="fixed inset-0 z-10 overflow-hidden text-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      <AnimatePresence>
        {phase === 'ready' && (
          <motion.div
            key="ready"
            className="absolute inset-0 flex flex-col items-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(6.5rem,15vh)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1.2 }}
          >
            <p className="font-display text-lg italic text-[#D5DBFF] sm:text-2xl">{start.lead}</p>
            <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-tight text-white sm:text-6xl">
              {name}
            </h1>
            <p className="ny-numerals ny-outline mt-[7vh] text-[min(33vw,26vh)] leading-none">{oldYear}</p>
            <div className="mt-auto">
              <button type="button" className="ny-btn" onClick={begin}>
                {start.cta}
              </button>
              <p className="mt-3 font-body text-sm text-[#C5CCF5]">{start.hint}</p>
            </div>
          </motion.div>
        )}
        {phase === 'midnight' && (
          <motion.div
            key="midnight"
            className="absolute inset-x-0 top-[54%] px-6"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
          >
            <p className="ny-gold ny-script whitespace-nowrap text-[min(11.5vw,5rem)] leading-tight">{finale.title}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-white sm:text-4xl">{name}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-live="assertive" className="pointer-events-none absolute inset-0">
        <AnimatePresence>
          {phase === 'counting' && (
            <motion.span
              key={count}
              className="ny-numerals ny-gold absolute inset-0 flex items-center justify-center pb-[18vh] text-[min(78vw,58vh)] leading-none"
              initial={{ scale: 1.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.55, opacity: 0, transition: { duration: 0.28 } }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {pile.map((item, k) => {
          const i = first + k
          const out = i < shown
          const under = shown - 1 - i
          return (
            <motion.figure
              key={item.src}
              className={`ny-card absolute left-1/2 top-[45%] ${item.tall ? 'ny-hero-tall' : 'ny-hero'}`}
              style={{ zIndex: 10 + i }}
              aria-hidden={!out}
              initial={{ x: '-50%', y: '-50%', scale: 0.04, opacity: 0, rotate: tilt(i) * -5 }}
              animate={
                out
                  ? { x: '-50%', y: '-50%', scale: 1 - under * 0.03, opacity: 1, rotate: tilt(i) * (under ? 1.8 : 0.7) }
                  : { x: '-50%', y: '-50%', scale: 0.04, opacity: 0, rotate: tilt(i) * -5 }
              }
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              transition={{ type: 'spring', stiffness: 120, damping: 15, opacity: { duration: 0.2 } }}
            >
              <MomentMedia item={item} active={out && under === 0} />
              <figcaption className="ny-caption">{item.caption}</figcaption>
            </motion.figure>
          )
        })}
      </AnimatePresence>

      {phase === 'show' && (
        <div className="safe-b absolute inset-x-0 bottom-0 z-50">
          <button type="button" className="ny-btn-quiet" onClick={onDone}>
            {show.skip}
          </button>
        </div>
      )}

      {phase === 'midnight' && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-[70] bg-[#FFF3D2]"
          initial={{ opacity: 0.9 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        />
      )}
    </motion.section>
  )
}
