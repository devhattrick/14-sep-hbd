import { motion, useReducedMotion } from 'framer-motion'
import { christmas, type GiftItem } from '../../data/christmas'
import LightTree from './LightTree'

type Props = { onReplay: () => void; onSelect: (item: GiftItem) => void }

export default function TreeFinale({ onReplay, onSelect }: Props) {
  const reduce = useReducedMotion()
  const { title, lines, signature, hint, replay } = christmas.finale
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.2 : 0.9, delay: reduce ? 0 : delay },
  })

  return (
    <motion.section
      className="relative z-10 mx-auto grid min-h-app w-full max-w-6xl content-center px-6 pb-10 pt-20 text-center lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-10 lg:py-6 lg:text-left"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <header className="lg:col-start-2 lg:row-start-2">
        <motion.h1
          className="xmas-gold font-xmas text-[3.4rem] leading-[1.05] sm:text-7xl lg:text-8xl"
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(-20% 100% -20% -5%)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(-20% -5% -20% -5%)' }}
          transition={{ duration: reduce ? 0.2 : 2, delay: reduce ? 0 : 0.5, ease: 'easeInOut' }}
        >
          {title}
        </motion.h1>
        <motion.p
          className="mt-2 font-display text-[1.75rem] font-semibold leading-snug text-white sm:text-4xl"
          {...rise(2.1)}
        >
          {christmas.name}
        </motion.p>
      </header>

      <div className="-mx-6 h-[54vh] min-h-[340px] lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:mx-0 lg:h-[88vh]">
        <LightTree onSelect={onSelect} />
      </div>

      <div className="xmas-wish mx-auto max-w-md lg:col-start-2 lg:row-start-3 lg:mx-0 lg:mt-7">
        <div className="space-y-4">
          {lines.map((line, i) => (
            <motion.p key={line} className="font-body text-base leading-relaxed text-[#EAF5F2]" {...rise(2.9 + i * 0.8)}>
              {line}
            </motion.p>
          ))}
        </div>
        <motion.p className="mt-5 font-script text-3xl text-[#FFD98A]" {...rise(5.4)}>
          {signature} 🤍
        </motion.p>
        <motion.div className="mt-6 flex flex-col items-center gap-3 lg:items-start" {...rise(5.9)}>
          <button type="button" className="xmas-btn" onClick={onReplay}>
            {replay}
          </button>
          <p className="font-body text-sm text-[#C4DEDA]">{hint}</p>
        </motion.div>
      </div>
    </motion.section>
  )
}
