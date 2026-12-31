import { useEffect, useRef } from 'react'
import type { Moment } from '../../data/newyear'
import { withBase } from '../../lib/hooks'

type Props = {
  item: Moment
  /** Clips play while this is true. Leave it out to play whenever they are on screen. */
  active?: boolean
  lazy?: boolean
}

/** A photo, or a silent clip that only runs while someone can see it. */
export default function MomentMedia({ item, active, lazy }: Props) {
  const ref = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const run = (on: boolean) => {
      if (on) video.play().catch(() => {})
      else video.pause()
    }
    if (active !== undefined) {
      run(active)
      return
    }
    const observer = new IntersectionObserver(([entry]) => run(entry.isIntersecting), { threshold: 0.35 })
    observer.observe(video)
    return () => observer.disconnect()
  }, [active])

  const shape = `block w-full object-cover ${item.tall ? 'aspect-[9/16]' : 'aspect-[3/4]'}`
  if (item.type === 'clip')
    return (
      <video
        ref={ref}
        className={shape}
        src={withBase(item.src)}
        poster={item.poster && withBase(item.poster)}
        aria-label={item.alt}
        muted
        loop
        playsInline
        preload={lazy ? 'none' : 'auto'}
      />
    )
  return (
    <img
      className={shape}
      src={withBase(item.src)}
      alt={item.alt}
      loading={lazy ? 'lazy' : undefined}
      draggable={false}
    />
  )
}
