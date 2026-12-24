import { motion, useReducedMotion } from 'framer-motion'

export type BoxState = 'closed' | 'shaking' | 'open'

/** A real CSS-3D gift box: four walls, a floor, and a lid that flies off. */
export default function GiftBox({ state, size }: { state: BoxState; size: number }) {
  const reduce = useReducedMotion()
  const half = size / 2
  const wallH = size * 0.78
  const lidH = size * 0.2
  const over = size * 0.05
  const open = state === 'open'

  const wall = (turn: number, inside = false) => ({
    width: size,
    height: wallH,
    left: -half,
    top: -wallH,
    transform: `rotateY(${turn}deg) translateZ(${half - (inside ? 1 : 0)}px)`,
  })
  const lidWall = (turn: number) => ({
    width: size + over * 2,
    height: lidH,
    left: -half - over,
    top: 0,
    transform: `rotateY(${turn}deg) translateZ(${half + over}px)`,
  })
  const turns = [0, 90, 180, 270]

  return (
    <div className="relative" style={{ width: size * 1.5, height: size * 1.45, perspective: size * 5 }}>
      {/* contact shadow on the snow */}
      <div
        className="absolute bottom-0 left-1/2 h-[16%] w-[112%] -translate-x-1/2 rounded-[50%] blur-md"
        style={{ background: 'radial-gradient(closest-side, rgba(8,45,50,.6), transparent)' }}
      />
      <motion.div
        className="xmas-3d absolute left-1/2"
        style={{ bottom: size * 0.17, rotateX: -24 }}
        initial={false}
        animate={
          state === 'shaking' && !reduce
            ? {
                rotateY: [-30, -38, -20, -42, -18, -36, -30],
                rotateZ: [0, -4, 4, -6, 6, -3, 0],
                y: [0, -6, 0, -14, 0, -20, 0],
              }
            : open || reduce
              ? { rotateY: -30, rotateZ: 0, y: 0 }
              : { rotateY: [-30, -52, -30], rotateZ: 0, y: [0, -7, 0] }
        }
        transition={
          state === 'shaking'
            ? { duration: 1.15, ease: 'easeInOut' }
            : open
              ? { duration: 0.4 }
              : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* glowing inside, visible once the lid is gone */}
        {turns.map((t) => (
          <div key={`in${t}`} className="xmas-inside absolute" style={wall(t, true)} />
        ))}
        {turns.map((t) => (
          <div key={t} className="xmas-wall absolute" style={{ ...wall(t), filter: undefined }}>
            <div className="absolute inset-0" style={{ background: t % 180 ? 'rgba(40,0,8,.32)' : 'none' }} />
          </div>
        ))}

        {/* lid */}
        <motion.div
          className="xmas-3d absolute left-0"
          style={{ top: -wallH - lidH * 0.55 }}
          initial={false}
          animate={
            open
              ? { y: -1500, x: size * 1.1, rotateX: 200, rotateZ: 80 }
              : { y: 0, x: 0, rotateX: 0, rotateZ: 0 }
          }
          transition={{ duration: open ? (reduce ? 0.01 : 1.25) : 0, ease: [0.2, 0.7, 0.4, 1] }}
        >
          {turns.map((t) => (
            <div key={t} className="xmas-wall xmas-lid absolute" style={lidWall(t)}>
              <div className="absolute inset-0" style={{ background: t % 180 ? 'rgba(40,0,8,.3)' : 'none' }} />
            </div>
          ))}
          <div
            className="xmas-lid-top absolute"
            style={{
              width: size + over * 2,
              height: size + over * 2,
              left: -half - over,
              top: -half - over,
              transform: 'rotateX(90deg)',
            }}
          />
          <svg
            className="absolute"
            viewBox="0 0 200 130"
            style={{ width: size * 0.86, left: -size * 0.43, bottom: -size * 0.03, transform: 'rotateY(30deg)' }}
          >
            <defs>
              <linearGradient id="xbow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFF0B8" />
                <stop offset=".5" stopColor="#F0BE4E" />
                <stop offset="1" stopColor="#BD7F1C" />
              </linearGradient>
            </defs>
            <g fill="url(#xbow)" stroke="#A86F14" strokeWidth="1.5" strokeLinejoin="round">
              <path d="M96 96C70 112 44 118 22 128L30 108 12 102C44 100 72 92 98 84Z" />
              <path d="M104 96C130 112 156 118 178 128L170 108 188 102C156 100 128 92 102 84Z" />
              <path d="M100 86C70 92 20 88 14 54 10 22 56 14 100 80Z" />
              <path d="M100 86C130 92 180 88 186 54 190 22 144 14 100 80Z" />
              <path d="M100 84C76 66 66 20 84 8 98 0 108 40 100 84Z" />
              <path d="M100 84C124 66 134 20 116 8 102 0 92 40 100 84Z" />
              <ellipse cx="100" cy="85" rx="15" ry="13" />
            </g>
            <g fill="#8A5710" opacity=".45">
              <path d="M94 82C70 78 40 70 32 52 58 50 80 66 94 82Z" />
              <path d="M106 82C130 78 160 70 168 52 142 50 120 66 106 82Z" />
            </g>
          </svg>
        </motion.div>
      </motion.div>
    </div>
  )
}
