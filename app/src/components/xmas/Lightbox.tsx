import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { GiftItem } from '../../data/christmas'
import GiftMedia from './GiftMedia'

/** Full-size view of one photo or the clip. Tap anywhere, or Escape, to close. */
export default function Lightbox({ item, onClose }: { item: GiftItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      before?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#031216]/85 p-5"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.figure
        className="rounded-md bg-[#FFFDF6] p-3 shadow-2xl"
        initial={{ scale: 0.7, rotate: -5 }}
        animate={{ scale: 1, rotate: -1 }}
        exit={{ scale: 0.8 }}
        transition={{ type: 'spring', stiffness: 220, damping: 21 }}
      >
        <GiftMedia
          item={item}
          className="block h-auto max-h-[72vh] w-auto max-w-[min(84vw,720px)] rounded-sm"
        />
        <figcaption className="pb-1 pt-3 text-center font-script text-2xl text-[#8C1622]">
          {item.caption}
        </figcaption>
      </motion.figure>
      <button
        ref={closeRef}
        type="button"
        aria-label="ปิด"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-xl text-ink"
      >
        ✕
      </button>
    </motion.div>
  )
}
