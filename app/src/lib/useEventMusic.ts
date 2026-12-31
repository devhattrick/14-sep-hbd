import { useCallback, useEffect, useRef, useState } from 'react'
import { withBase } from './hooks'
import { MusicBox, type Tune } from './musicBox'

type Options = {
  /** Path of an mp3 under public/. Empty = the built-in music box plays `tunes`. */
  file: string
  volume: number
  tunes: Tune[]
  /** Seconds after the opening tap. */
  chimeAt: number
  startAt: number
  /** Clock ticks, one per second, starting at the tap. */
  ticks?: number
}

/** Sound for one event. Pass a constant object: it is read when `begin` runs. */
export function useEventMusic(options: Options) {
  const [playing, setPlaying] = useState(false)
  const box = useRef<MusicBox | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const wanted = useRef(false)
  /** The music itself has begun, as opposed to sound only being allowed. */
  const struck = useRef(false)

  /** Must be called from a tap, or the browser keeps it silent. */
  const begin = useCallback(() => {
    const { file, volume, tunes, chimeAt, startAt, ticks = 0 } = options
    if (!box.current) box.current = new MusicBox(volume, tunes)
    for (let i = 0; i < ticks; i++) box.current.tick(i)
    box.current.chime(chimeAt)
    if (file) {
      audio.current ??= Object.assign(new Audio(withBase(file)), { loop: true, volume })
      audio.current.play().catch(() => {
        wanted.current = false
        setPlaying(false)
      })
    } else {
      box.current.start(startAt)
    }
    struck.current = true
    wanted.current = true
    setPlaying(true)
  }, [options])

  const setSound = useCallback((on: boolean) => {
    if (on) {
      box.current?.resume()
      if (struck.current) void audio.current?.play().catch(() => {})
    } else {
      box.current?.pause()
      audio.current?.pause()
    }
  }, [])

  /** Firework sound; silent while the music is off. */
  const boom = useCallback((gain?: number) => {
    if (wanted.current && !document.hidden) box.current?.boom(0, gain)
  }, [])

  /** One countdown tick, now. */
  const tick = useCallback(() => {
    if (wanted.current && !document.hidden) box.current?.tick()
  }, [])

  /** Starts the music without a tap; heard only if `toggle` has turned sound on. */
  const strike = useCallback(() => {
    struck.current = true
    if (wanted.current) {
      box.current?.chime()
      void audio.current?.play().catch(() => {})
    }
    if (!options.file) box.current?.start(1)
  }, [options])

  const toggle = useCallback(() => {
    if (!box.current) {
      // first tap on a page that started by itself: this is what unlocks sound
      const { file, volume, tunes } = options
      box.current = new MusicBox(volume, tunes)
      box.current.chime()
      if (file) {
        const a = Object.assign(new Audio(withBase(file)), { loop: true, volume })
        audio.current = a
        void a.play().then(() => struck.current || a.pause()).catch(() => {})
      } else if (struck.current) box.current.start(1)
      wanted.current = true
      setPlaying(true)
      return
    }
    wanted.current = !wanted.current
    setPlaying(wanted.current)
    setSound(wanted.current)
  }, [options, setSound])

  const stop = useCallback(() => {
    box.current?.destroy()
    box.current = null
    audio.current?.pause()
    audio.current = null
    wanted.current = false
    struck.current = false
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

  return { playing, begin, toggle, stop, boom, tick, strike }
}
