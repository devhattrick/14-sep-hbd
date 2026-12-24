import type { GiftItem } from '../../data/christmas'
import { withBase } from '../../lib/hooks'

/** A photo, or a silent looping clip. */
export default function GiftMedia({ item, className }: { item: GiftItem; className?: string }) {
  if (item.type === 'clip') {
    return (
      <video
        className={className}
        src={withBase(item.src)}
        poster={item.poster && withBase(item.poster)}
        style={{ objectPosition: item.focus }}
        aria-label={item.alt}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
    )
  }
  return (
    <img
      className={className}
      src={withBase(item.src)}
      alt={item.alt}
      style={{ objectPosition: item.focus }}
      draggable={false}
    />
  )
}
