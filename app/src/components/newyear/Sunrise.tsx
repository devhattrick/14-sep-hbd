import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { newyear, type Moment } from '../../data/newyear'
import { fireConfetti, resetConfetti } from '../../lib/confetti'
import MomentMedia from './MomentMedia'

type Props = { onReplay: () => void; onSelect: (item: Moment) => void }

const COLORS = ['#F2B544', '#FFFFFF', '#FF9DB0', '#7FC4E8']

const columnsFor = (width: number) => (width >= 1024 ? 4 : width >= 768 ? 3 : 2)

/**
 * Splits the moments into real columns, shortest first. CSS multi-column would
 * be simpler, but Safari leaves videos blank in every column after the first.
 */
function useColumns() {
  const [count, setCount] = useState(() => columnsFor(window.innerWidth))
  useEffect(() => {
    const on = () => setCount(columnsFor(window.innerWidth))
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return useMemo(() => {
    const columns = Array.from({ length: count }, () => ({ height: 0, items: [] as Moment[] }))
    for (const item of newyear.items) {
      const column = columns.reduce((a, b) => (b.height < a.height ? b : a))
      column.items.push(item)
      column.height += item.tall ? 16 / 9 : 4 / 3
    }
    return columns.map((c) => c.items)
  }, [count])
}

/** Morning of 1 January: the greeting in the sky, then the wishes and photos on the sand. */
export default function Sunrise({ onReplay, onSelect }: Props) {
  const reduce = useReducedMotion()
  const columns = useColumns()
  const { title, scroll, lines, signature, galleryTitle, galleryHint, replay } = newyear.finale
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.2 : 1, delay: reduce ? 0 : delay },
  })
  const inView = {
    initial: { opacity: 0, y: reduce ? 0 : 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reduce ? 0.2 : 0.8 },
  }

  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const x of [0, 1])
        fireConfetti({
          particleCount: window.innerWidth < 768 ? 60 : 120,
          angle: x ? 120 : 60,
          spread: 60,
          startVelocity: 46,
          gravity: 0.7,
          ticks: 280,
          origin: { x, y: 0.75 },
          colors: COLORS,
        })
    }, 1700)
    return () => {
      window.clearTimeout(id)
      resetConfetti()
    }
  }, [])

  return (
    <motion.section
      className="relative z-10 text-center text-[#1D2B53]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4 }}
    >
      <header className="h-app relative flex min-h-[520px] flex-col items-center px-6 pt-[max(5.5rem,13vh)]">
        <motion.h1 {...rise(1)}>
          <span className="ny-script block whitespace-nowrap text-[min(12.8vw,6rem)] leading-tight">{title}</span>
          <span className="ny-numerals ny-sunrise-year mt-1 block text-[min(35vw,24vh)] leading-[1.05]">{newyear.year}</span>
        </motion.h1>
        <motion.p className="font-display text-[1.75rem] font-semibold leading-snug sm:text-4xl" {...rise(1.8)}>
          {newyear.name}
        </motion.p>
        <motion.p className="ny-scroll-cue absolute inset-x-0 bottom-24 font-body text-sm font-medium" {...rise(3)}>
          {scroll}
          <svg className="mx-auto mt-1" width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path d="M4 8l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </motion.p>
      </header>

      <div className="relative bg-[#FBF0DF] pb-16">
        {/* the last wave on the sand */}
        <svg className="absolute inset-x-0 bottom-full h-14 w-full" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden>
          <path d="M0 26Q180 0 380 24T780 22T1160 26T1440 16V61H0Z" fill="#FFFFFF" />
          <path d="M0 40Q200 16 400 38T800 36T1180 40T1440 30V61H0Z" fill="#FBF0DF" />
        </svg>

        <div className="mx-auto max-w-xl space-y-6 px-7 pt-12 sm:pt-16">
          {lines.map((line) => (
            <motion.p key={line} className="font-display text-xl leading-relaxed sm:text-2xl sm:leading-relaxed" {...inView}>
              {line}
            </motion.p>
          ))}
          <motion.p className="ny-script pt-2 text-[2.6rem] leading-tight text-[#B4475F] sm:text-5xl" {...inView}>
            {signature} 🤍
          </motion.p>
        </div>

        <motion.div className="px-6 pb-7 pt-20" {...inView}>
          <h2 className="font-display text-3xl font-semibold [text-wrap:balance] sm:text-4xl">{galleryTitle}</h2>
          <p className="mt-2 font-body text-sm text-[#4A5680]">{galleryHint}</p>
        </motion.div>
        <div className="mx-auto flex max-w-6xl items-start gap-3 px-3 sm:gap-5 sm:px-6">
          {columns.map((items, c) => (
            <div key={c} className="min-w-0 flex-1 space-y-3 sm:space-y-5">
              {items.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`ดู${item.type === 'clip' ? 'คลิป' : 'รูป'} ${item.caption}`}
                  onClick={() => onSelect(item)}
                  className="ny-tile block w-full overflow-hidden rounded-xl"
                >
                  <MomentMedia item={item} lazy />
                </button>
              ))}
            </div>
          ))}
        </div>

        <button type="button" className="ny-btn mt-10" onClick={onReplay}>
          {replay}
        </button>
      </div>
    </motion.section>
  )
}
