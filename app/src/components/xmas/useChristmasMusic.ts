import { christmas } from '../../data/christmas'
import { christmasTunes } from '../../lib/musicBox'
import { useEventMusic } from '../../lib/useEventMusic'

const options = { ...christmas.music, tunes: christmasTunes, chimeAt: 1.15, startAt: 2 }

export const useChristmasMusic = () => useEventMusic(options)
