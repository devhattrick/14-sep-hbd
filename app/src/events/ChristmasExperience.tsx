import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import '../components/xmas/xmas.css'
import Lightbox from '../components/xmas/Lightbox'
import TreeFinale from '../components/xmas/TreeFinale'
import Unboxing from '../components/xmas/Unboxing'
import WinterNight from '../components/xmas/WinterNight'
import { useChristmasMusic } from '../components/xmas/useChristmasMusic'
import { christmas, type GiftItem } from '../data/christmas'
import { useScrollLock, withBase } from '../lib/hooks'

/** gift box → photos fly out → tree of light */
export default function ChristmasExperience() {
  const [stage, setStage] = useState<'gift' | 'tree'>('gift')
  const [opened, setOpened] = useState(false)
  const [viewing, setViewing] = useState<GiftItem | null>(null)
  const music = useChristmasMusic()

  useScrollLock(stage === 'gift' || viewing !== null)

  /* Fetch the photos while the box is still closed. */
  useEffect(() => {
    for (const item of christmas.items) {
      new Image().src = withBase(item.poster ?? item.src)
    }
  }, [])

  const { begin, stop } = music
  const open = useCallback(() => {
    setOpened(true)
    begin()
  }, [begin])
  const replay = useCallback(() => {
    stop()
    setOpened(false)
    setStage('gift')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [stop])
  const closeViewer = useCallback(() => setViewing(null), [])

  return (
    <main className="relative min-h-app w-full bg-[#071F24]">
      <div className="fixed inset-0">
        <WinterNight moon={stage === 'gift'} />
        {stage === 'tree' && <div className="absolute inset-0 bg-[#04161B]/75" aria-hidden />}
      </div>

      {opened && (
        <button
          type="button"
          onClick={music.toggle}
          aria-pressed={music.playing}
          aria-label={music.playing ? 'ปิดเพลง' : 'เปิดเพลง'}
          className="fixed right-4 z-[90] flex h-12 w-12 items-center justify-center rounded-full bg-white/85 text-lg shadow-lg backdrop-blur-md transition-transform active:scale-95"
          style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <span className={music.playing ? '' : 'opacity-60'}>{music.playing ? '🔔' : '🔕'}</span>
        </button>
      )}

      <AnimatePresence mode="wait">
        {stage === 'gift' ? (
          <Unboxing key="gift" onOpen={open} onNext={() => setStage('tree')} onSelect={setViewing} />
        ) : (
          <TreeFinale key="tree" onReplay={replay} onSelect={setViewing} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewing && <Lightbox key={viewing.src} item={viewing} onClose={closeViewer} />}
      </AnimatePresence>
    </main>
  )
}
