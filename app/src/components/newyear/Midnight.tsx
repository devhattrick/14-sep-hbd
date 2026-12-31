import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { newyear } from '../../data/newyear'
import { withBase } from '../../lib/hooks'
import { FireworkSky, PALETTES } from '../../lib/fireworkSky'
import MomentMedia from './MomentMedia'

type Phase = 'waiting' | 'ready' | 'counting' | 'midnight' | 'show'
type Props = {
  playing: boolean
  onSound: () => void
  /** One second of the real countdown's last few. */
  onTick: () => void
  /** The real midnight. */
  onStrike: () => void
  /** Runs inside the tap, so sound is allowed to start. */
  onStart: () => void
  onBoom: (gain?: number) => void
  onDone: () => void
}

const { items, countFrom, finale, name, start, show, thanks, waiting, year } = newyear
const TARGET = Date.parse(newyear.midnight)
const secondsLeft = () => Math.max(0, Math.ceil((TARGET - Date.now()) / 1000))
const MIDNIGHT = 6200
const FLIGHT = 600
/** Cards left on the pile under the newest one. */
const PILE = 4
const tilt = (i: number) => (i % 2 ? 1 : -1) * (2 + ((i * 7) % 5))

/** Hours, minutes and seconds; every digit has its own cell, so nothing shifts as it runs. */
function Clock({ seconds }: { seconds: number }) {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return (
    <div role="timer" className="flex justify-center gap-[4.5vw] sm:gap-9">
      {parts.map((value, i) => (
        <div key={waiting.units[i]}>
          <p className="ny-numerals flex justify-center text-[min(19vw,17vh)] leading-none">
            {[...String(value).padStart(2, '0')].map((digit, k) => (
              <span key={k} className="ny-gold ny-digit">
                {digit}
              </span>
            ))}
          </p>
          <p className="mt-1 font-body text-sm text-[#C5CCF5] sm:text-base">{waiting.units[i]}</p>
        </div>
      ))}
    </div>
  )
}

/** Countdown → 2027 in sparks → one firework for every photo and clip. */
export default function Midnight({ playing, onSound, onTick, onStrike, onStart, onBoom, onDone }: Props) {
  const reduce = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const sky = useRef<FireworkSky | null>(null)
  const [phase, setPhase] = useState<Phase>(() => (secondsLeft() > 0 ? 'waiting' : 'ready'))
  /** Real seconds to midnight while waiting; the short countdown's own once it is over. */
  const [count, setCount] = useState(() => secondsLeft() || countFrom)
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

  /* Read from the clock every time, so a phone that slept catches up when it wakes. */
  useEffect(() => {
    if (phase !== 'waiting') return
    let id = 0
    const sync = () => {
      window.clearTimeout(id)
      const left = secondsLeft()
      if (left > 0) {
        setCount(left)
        id = window.setTimeout(sync, (TARGET - Date.now()) % 1000 || 1000)
      } else if (!document.hidden) {
        // nobody is looking at a hidden tab: the fireworks wait for them
        onStrike()
        if (reduce) onDone()
        else setPhase('midnight')
      }
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [phase, reduce, onStrike, onDone])

  const lastSeconds = phase === 'waiting' && count <= countFrom
  useEffect(() => {
    if (lastSeconds) onTick()
  }, [lastSeconds, count, onTick])
  const bigCount = phase === 'counting' || (lastSeconds && !reduce)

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
        {phase === 'waiting' && !bigCount && (
          <motion.div
            key="waiting"
            className="absolute inset-0 flex flex-col items-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(6.5rem,15vh)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1.2 }}
          >
            <p className="font-display text-lg italic text-[#D5DBFF] sm:text-2xl">{start.lead}</p>
            <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-tight text-white sm:text-6xl">
              {name}
            </h1>
            <div className="mt-[8vh]">
              <Clock seconds={count} />
            </div>
            <p className="mt-4 font-display text-xl italic text-[#D5DBFF] sm:text-2xl">{waiting.until}</p>
            <div className="mt-auto">
              {!playing && (
                <button type="button" className="ny-btn" onClick={onSound}>
                  {waiting.soundOff}
                </button>
              )}
              <p className="mt-3 font-body text-sm text-[#C5CCF5]">
                {playing ? waiting.soundOn : waiting.soundOffHint}
              </p>
            </div>
          </motion.div>
        )}
        {phase === 'ready' && (
          <motion.div
            key="ready"
            className="absolute inset-0 flex flex-col items-center overflow-y-auto px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(5rem,11vh)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1.2 }}
          >
            <p className="font-display text-lg italic text-[#D5DBFF] sm:text-2xl">{start.lead}</p>
            <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-tight text-white sm:text-6xl">
              {name}
            </h1>
            <motion.figure
              className="ny-card ny-thanks mt-[2.5vh] shrink-0"
              initial={{ opacity: 0, y: reduce ? 0 : 24, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              <img src={withBase(thanks.src)} alt={thanks.alt} width={1080} height={1440} className="block h-auto w-full" />
              <figcaption className="ny-caption">{thanks.names}</figcaption>
            </motion.figure>
            <p className="mt-[2.5vh] max-w-[19rem] font-display text-lg italic leading-snug text-white [text-wrap:balance] sm:max-w-none sm:text-2xl">
              {thanks.message}
            </p>
            <div className="mt-auto pt-[2.5vh]">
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
          {bigCount && (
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
