import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import '../components/newyear/newyear.css'
import Midnight from '../components/newyear/Midnight'
import SeaSky from '../components/newyear/SeaSky'
import Sunrise from '../components/newyear/Sunrise'
import Lightbox from '../components/xmas/Lightbox'
import { newyear, type Moment } from '../data/newyear'
import { useScrollLock, withBase } from '../lib/hooks'
import { newYearTunes } from '../lib/musicBox'
import { useEventMusic } from '../lib/useEventMusic'

const sound = {
  ...newyear.music,
  tunes: newYearTunes,
  ticks: newyear.countFrom,
  chimeAt: newyear.countFrom,
  startAt: newyear.countFrom + 1,
}

/** countdown over the sea → fireworks that open into photos → first sunrise */
export default function NewYearExperience() {
  const [stage, setStage] = useState<'midnight' | 'sunrise'>('midnight')
  const [started, setStarted] = useState(false)
  const [viewing, setViewing] = useState<Moment | null>(null)
  const { playing, begin, stop, toggle, boom, tick, strike } = useEventMusic(sound)

  useScrollLock(stage === 'midnight' || viewing !== null)

  /* Fetch the photos while the countdown is still running. */
  useEffect(() => {
    for (const item of newyear.items) new Image().src = withBase(item.poster ?? item.src)
  }, [])

  const start = useCallback(() => {
    setStarted(true)
    begin()
  }, [begin])
  const count = useCallback(() => {
    setStarted(true)
    tick()
  }, [tick])
  const done = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setStage('sunrise')
  }, [])
  const replay = useCallback(() => {
    stop()
    setStarted(false)
    setStage('midnight')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [stop])
  const closeViewer = useCallback(() => setViewing(null), [])

  return (
    <main className="relative min-h-app w-full bg-[#070B26]">
      <div className="fixed inset-0">
        <SeaSky dawn={stage === 'sunrise'} />
      </div>

      {(started || playing) && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? 'ปิดเพลง' : 'เปิดเพลง'}
          className="fixed right-4 z-[90] flex h-12 w-12 items-center justify-center rounded-full bg-white/85 text-lg shadow-lg backdrop-blur-md transition-transform active:scale-95"
          style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <span className={playing ? '' : 'opacity-60'}>{playing ? '🔔' : '🔕'}</span>
        </button>
      )}

      <AnimatePresence>
        {stage === 'midnight' ? (
          <Midnight
            key="midnight"
            playing={playing}
            onSound={toggle}
            onStart={start}
            onTick={count}
            onStrike={strike}
            onBoom={boom}
            onDone={done}
          />
        ) : (
          <Sunrise key="sunrise" onReplay={replay} onSelect={setViewing} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewing && <Lightbox key={viewing.src} item={viewing} onClose={closeViewer} />}
      </AnimatePresence>
    </main>
  )
}
