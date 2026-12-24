import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { currentEvent, events, type SiteEvent } from '../data/events'

type Props = {
  selected: SiteEvent
  onPick: (event: SiteEvent) => void
}

/** Top-left button that lists every event on the site. */
export default function EventPicker({ selected, onPick }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const today = currentEvent()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className="fixed left-4 z-[92] font-body"
      style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-label={`เลือก Event (ตอนนี้: ${selected.name})`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 items-center gap-2 rounded-full bg-white/85 pl-4 pr-3.5 text-sm font-medium text-ink shadow-[0_10px_28px_-10px_rgba(20,30,50,.6)] backdrop-blur-md transition-transform active:scale-95"
      >
        <span className="text-lg">{selected.emoji}</span>
        <span>Events</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden
          className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            className="mt-2 w-64 overflow-hidden rounded-3xl bg-white/95 p-2 text-ink shadow-[0_24px_60px_-18px_rgba(20,30,50,.65)] backdrop-blur-md"
            style={{ transformOrigin: 'top left' }}
            initial={{ opacity: 0, scale: 0.92, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {events.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-current={e.id === selected.id}
                  onClick={() => {
                    setOpen(false)
                    onPick(e)
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    e.id === selected.id ? 'bg-ink/10' : 'hover:bg-ink/5'
                  }`}
                >
                  <span className="text-2xl">{e.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{e.name}</span>
                    <span className="block text-xs text-ink/70">{e.dateLabel}</span>
                  </span>
                  {e.id === today.id && (
                    <span className="rounded-full bg-[#B3202C] px-2 py-0.5 text-[11px] font-medium text-white">
                      Now
                    </span>
                  )}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
