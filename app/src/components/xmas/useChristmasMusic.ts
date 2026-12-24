import { useCallback, useEffect, useRef, useState } from 'react'
import { christmas } from '../../data/christmas'
import { withBase } from '../../lib/hooks'
import { MusicBox } from '../../lib/musicBox'

/** Plays christmas.music.file when set, otherwise the built-in music box. */
export function useChristmasMusic() {
  const [playing, setPlaying] = useState(false)
  const box = useRef<MusicBox | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const wanted = useRef(false)

  /** Call from the tap that opens the gift. */
  const begin = useCallback(() => {
    const { file, volume } = christmas.music
    if (!box.current) box.current = new MusicBox(volume)
    box.current.chime(1.15)
    if (file) {
      audio.current ??= Object.assign(new Audio(withBase(file)), { loop: true, volume })
      audio.current.play().catch(() => {
        wanted.current = false
        setPlaying(false)
      })
    } else {
      box.current.start(2)
    }
    wanted.current = true
    setPlaying(true)
  }, [])

  const setSound = useCallback((on: boolean) => {
    if (on) {
      box.current?.resume()
      void audio.current?.play().catch(() => {})
    } else {
      box.current?.pause()
      audio.current?.pause()
    }
  }, [])

  const toggle = useCallback(() => {
    wanted.current = !wanted.current
    setPlaying(wanted.current)
    setSound(wanted.current)
  }, [setSound])

  const stop = useCallback(() => {
    box.current?.destroy()
    box.current = null
    audio.current?.pause()
    audio.current = null
    wanted.current = false
    setPlaying(false)
  }, [])

  /* Go quiet when the phone is locked or the tab is in the background. */
  useEffect(() => {
    const onVisibility = () => {
      if (wanted.current) setSound(!document.hidden)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      stop()
    }
  }, [setSound, stop])

  return { playing, begin, toggle, stop }
}
