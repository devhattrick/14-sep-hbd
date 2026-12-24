import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { christmas, type GiftItem } from '../../data/christmas'
import GiftBox from './GiftBox'
import GiftMedia from './GiftMedia'

type Phase = 'closed' | 'shaking' | 'flying' | 'settled'
type Props = {
  /** Runs inside the opening tap, so sound is allowed to start. */
  onOpen: () => void
  onNext: () => void
  onSelect: (item: GiftItem) => void
}

const SHAKE = 1.2
const STAGGER = 1.55
const FLIGHT = 2.3
const GOLD = ['#FFE9A8', '#F0BE4E', '#FFFFFF', '#D8303F', '#2F9E74']

function useStageSize() {
  const read = () => ({ w: window.innerWidth, h: window.visualViewport?.height ?? window.innerHeight })
  const [size, setSize] = useState(read)
  useEffect(() => {
    const on = () => setSize(read())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return size
}

/** Where everything sits, in px from the top-left of the stage. */
function layout(w: number, h: number) {
  const count = christmas.items.length
  const cols = w >= 1000 ? count : w >= 640 ? 3 : 2
  const rows = Math.ceil(count / cols)
  const boxSize = Math.min(w * 0.5, h * 0.3, 270)
  const openScale = rows === 1 ? 0.78 : 0.5
  const top = Math.max(h * 0.17, 128)
  const bottom = h - boxSize * 1.45 * openScale - (rows === 1 ? 84 : 78)
  const rowH = (bottom - top) / rows
  // cards are 3:4 plus a caption strip, so roughly 1.55 times as tall as wide
  const cardW = Math.min((w / cols) * 0.8, (rowH / 1.55) * (rows === 1 ? 0.94 : 1.0), 230)
  const heroW = Math.min(w * 0.68, (h * 0.56) / 1.5, 340)
  const spread = Math.min(w / cols, cardW * (rows === 1 ? 1.08 : 1.3))

  const slots = christmas.items.map((_, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    const c = col - (cols - 1) / 2
    return {
      x: w / 2 + c * spread,
      y: top + rowH * (row + 0.5) + (rows === 1 ? c * c * 9 - 20 : (col % 2 ? 7 : -7)),
      rotate: rows === 1 ? c * 3.4 : (i % 2 ? 4 : -4) + (row - 1) * 1.6,
    }
  })
  return { boxSize, openScale, cardW, heroW, slots, rows }
}

export default function Unboxing({ onOpen, onNext, onSelect }: Props) {
  const reduce = useReducedMotion()
  const { w, h } = useStageSize()
  const [phase, setPhase] = useState<Phase>('closed')
  const { boxSize, openScale, cardW, heroW, slots } = layout(w, h)

  const boxH = boxSize * 1.45
  const opened = phase === 'flying' || phase === 'settled'
  const closedY = Math.min(h * 0.59 - boxH / 2, h - boxH - 92)
  const openY = h - boxH * openScale - 66
  const mouthY = openY + boxH * openScale * 0.35

  useEffect(() => {
    if (phase !== 'shaking') return
    const id = window.setTimeout(() => setPhase(reduce ? 'settled' : 'flying'), reduce ? 60 : SHAKE * 1000)
    return () => window.clearTimeout(id)
  }, [phase, reduce])

  useEffect(() => {
    if (phase !== 'flying') return
    const total = 0.7 + STAGGER * (christmas.items.length - 1) + FLIGHT
    const id = window.setTimeout(() => setPhase('settled'), total * 1000)
    return () => window.clearTimeout(id)
  }, [phase])

  /* Rotating the phone mid-flight would strand cards: drop straight to the final layout. */
  const width = useRef(w)
  useEffect(() => {
    if (width.current === w) return
    width.current = w
    setPhase((p) => (p === 'flying' ? 'settled' : p))
  }, [w])

  useEffect(() => {
    if (phase !== 'flying') return
    const origin = { x: 0.5, y: 0.62 }
    const shared = { origin, colors: GOLD, disableForReducedMotion: true, zIndex: 60 }
    const small = window.innerWidth < 768
    void confetti({ ...shared, particleCount: small ? 90 : 170, spread: 100, startVelocity: small ? 44 : 62, ticks: 260, gravity: 0.8 })
    const snow = confetti.shapeFromText({ text: '❄', scalar: 2.4, color: '#FFFFFF' })
    const id = window.setTimeout(() => {
      void confetti({ ...shared, particleCount: small ? 26 : 46, spread: 150, startVelocity: 40, ticks: 340, gravity: 0.45, scalar: 2.2, shapes: [snow] })
    }, 260)
    return () => window.clearTimeout(id)
  }, [phase])
  useEffect(
    () => () => {
      confetti.reset()
    },
    [],
  )

  const open = useCallback(() => {
    onOpen()
    setPhase('shaking')
  }, [onOpen])

  return (
    <motion.section
      className="absolute inset-0 overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* light pouring out of the box */}
      <AnimatePresence>
        {opened && (
          <motion.div
            className="pointer-events-none absolute left-1/2"
            style={{ top: mouthY }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 1, phase === 'settled' ? 0.45 : 0.8], scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <div className="xmas-rays" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* heading */}
      <div className="absolute inset-x-0 z-10 px-6 text-center" style={{ top: Math.max(h * 0.1, 76) }}>
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="lead"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: phase === 'shaking' ? 0 : 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
            >
              <p className="font-display text-lg italic text-[#D9ECE8] sm:text-2xl">{christmas.gift.lead}</p>
              <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-tight text-white sm:text-6xl">
                {christmas.name}
              </h1>
            </motion.div>
          ) : (
            <motion.p
              key="title"
              className="xmas-gold font-xmas text-[2.6rem] leading-none sm:text-6xl"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
            >
              {christmas.finale.title}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* the box */}
      <motion.div
        className="absolute left-1/2 z-20"
        style={{ marginLeft: -boxSize * 0.75, transformOrigin: 'top center' }}
        initial={{ y: -boxH * 1.4, scale: 1 }}
        animate={{ y: opened ? openY : closedY, scale: opened ? openScale : 1 }}
        transition={
          phase === 'closed'
            ? { type: 'spring', stiffness: 90, damping: 12, delay: 0.25 }
            : { duration: reduce ? 0.01 : 0.8, ease: [0.16, 1, 0.3, 1] }
        }
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          disabled={phase !== 'closed'}
          onClick={open}
          className="block cursor-pointer disabled:cursor-default"
        >
          <GiftBox state={phase === 'closed' ? 'closed' : phase === 'shaking' ? 'shaking' : 'open'} size={boxSize} />
        </button>
      </motion.div>

      {/* what was inside */}
      {opened &&
        christmas.items.map((item, i) => {
          const slot = slots[i]
          const small = cardW / heroW
          const settled = phase === 'settled'
          const tilt = i % 2 ? 3 : -3
          return (
            <motion.button
              key={item.src}
              type="button"
              disabled={!settled}
              aria-label={`ดูรูป ${item.caption}`}
              onClick={() => onSelect(item)}
              className="absolute left-0 top-0"
              style={{ width: heroW, marginLeft: -heroW / 2, zIndex: 30 + i }}
              initial={{ x: w / 2, y: mouthY, scale: 0.05, rotate: tilt * -9, translateY: '-50%', opacity: 0 }}
              animate={
                settled
                  ? { x: slot.x, y: slot.y, scale: small, rotate: slot.rotate, opacity: 1 }
                  : {
                      x: [w / 2, w / 2, w / 2, slot.x],
                      y: [mouthY, h * 0.46, h * 0.45, slot.y],
                      scale: [0.05, 1, 1.03, small],
                      rotate: [tilt * -9, tilt, tilt * 0.4, slot.rotate],
                      opacity: [0, 1, 1, 1],
                    }
              }
              transition={
                settled
                  ? { duration: reduce ? 0.01 : 0.6, ease: [0.16, 1, 0.3, 1] }
                  : {
                      duration: FLIGHT,
                      delay: 0.7 + i * STAGGER,
                      times: [0, 0.32, 0.68, 1],
                      ease: ['circOut', 'linear', 'easeInOut'],
                      opacity: { duration: 0.15, delay: 0.7 + i * STAGGER },
                    }
              }
              whileHover={settled ? { scale: small * 1.06 } : undefined}
            >
              <figure className="rounded-lg bg-[#FFFDF6] p-[4.5%] pb-0 shadow-[0_24px_50px_-16px_rgba(0,20,25,.75)]">
                <GiftMedia
                  item={item}
                  className={`block w-full rounded object-cover ${item.type === 'clip' ? 'aspect-square' : 'aspect-[3/4]'}`}
                />
                <figcaption
                  className="whitespace-nowrap py-[4%] text-center font-script text-[#8C1622]"
                  style={{ fontSize: heroW * 0.115, lineHeight: 1.2 }}
                >
                  {item.caption}
                </figcaption>
              </figure>
            </motion.button>
          )
        })}

      {/* actions */}
      <div className="absolute inset-x-0 bottom-0 z-50 flex flex-col items-center safe-b">
        {phase === 'closed' && (
          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
          >
            <button type="button" className="xmas-btn" onClick={open}>
              {christmas.gift.cta}
            </button>
            <p className="mt-2 font-body text-sm text-[#21494B]">{christmas.gift.hint}</p>
          </motion.div>
        )}
        {phase === 'flying' && (
          <button type="button" className="xmas-btn-quiet" onClick={() => setPhase('settled')}>
            {christmas.reveal.skip}
          </button>
        )}
        {phase === 'settled' && (
          <motion.button
            type="button"
            className="xmas-btn"
            onClick={onNext}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {christmas.reveal.next}
          </motion.button>
        )}
      </div>

      {/* flash as the lid goes */}
      {phase === 'flying' && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-[70] bg-[#FFF6D8]"
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      )}
    </motion.section>
  )
}
