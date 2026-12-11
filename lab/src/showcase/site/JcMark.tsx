import { delayBy } from './delayBy.ts'

const J_TRACE = 'M12 8.8V20l-3.5 3.5h-.7'
const C_TRACE = 'M23.2 8.5H20L16.5 12v8l3.5 3.5h3.2'

interface Pad {
  x: number
  y: number
  delay: number
}

const PADS: Pad[] = [
  { x: 12, y: 7, delay: 0 },
  { x: 25, y: 8.5, delay: 250 },
  { x: 6, y: 23.5, delay: 1300 },
  { x: 25, y: 23.5, delay: 1550 },
]

export function JcMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g fill="none" stroke="var(--color-accent-soft)" strokeWidth="1.8">
        <path d={J_TRACE} pathLength={1} className="draw" style={delayBy(150)} />
        <path d={C_TRACE} pathLength={1} className="draw" style={delayBy(400)} />
      </g>
      <g fill="var(--color-paper)" stroke="var(--color-warn)" strokeWidth="1.4">
        {PADS.map((pad) => (
          <circle
            key={`${pad.x}:${pad.y}`}
            cx={pad.x}
            cy={pad.y}
            r="1.8"
            className="pop"
            style={delayBy(pad.delay)}
          />
        ))}
      </g>
    </svg>
  )
}
