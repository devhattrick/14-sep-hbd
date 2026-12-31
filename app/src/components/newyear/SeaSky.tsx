import { HORIZON } from '../../lib/fireworkSky'
import { seededRandoms } from '../../lib/hooks'

const r = seededRandoms(400, 27)
const stars = Array.from({ length: 80 }, (_, i) => ({
  left: `${r[i] * 100}%`,
  top: `${r[i + 80] ** 1.3 * HORIZON * 96}%`,
  size: 1 + r[i + 160] * 1.8,
  delay: `${-r[i + 240] * 5}s`,
}))
/** Short strokes of light on the water, longer and wider apart towards the shore. */
const glints = Array.from({ length: 46 }, (_, i) => {
  const depth = r[i + 40] ** 1.4
  return {
    left: `${50 + (r[i + 100] - 0.5) * (22 + depth * 70)}%`,
    top: `${3 + depth * 90}%`,
    width: 14 + depth * 60,
    delay: `${-r[i + 200] * 4}s`,
  }
})

/** The sea at night; `dawn` brings up the first sunrise of the year. */
export default function SeaSky({ dawn }: { dawn: boolean }) {
  const horizon = `${HORIZON * 100}%`
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="ny-night-sky absolute inset-x-0 top-0" style={{ height: horizon }}>
        {stars.map((s, i) => (
          <span
            key={i}
            className="ny-star"
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>
      <div className="ny-night-sea absolute inset-x-0 bottom-0" style={{ top: horizon }} />

      <div className={`ny-dawn absolute inset-0 ${dawn ? 'ny-dawn-on' : ''}`}>
        <div className="ny-dawn-sky absolute inset-x-0 top-0 overflow-hidden" style={{ height: horizon }}>
          <div className="ny-sun" />
        </div>
        <div className="ny-dawn-sea absolute inset-x-0 bottom-0" style={{ top: horizon }} />
      </div>

      <div className="absolute inset-x-0 bottom-0" style={{ top: horizon }}>
        {glints.map((g, i) => (
          <span
            key={i}
            className={`ny-glint ${dawn ? 'ny-glint-dawn' : ''}`}
            style={{ left: g.left, top: g.top, width: g.width, animationDelay: g.delay }}
          />
        ))}
      </div>
    </div>
  )
}
