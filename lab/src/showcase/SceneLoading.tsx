const LANES = [-8, 0, 8]
const CHIP = { x: -20, y: 95, size: 50 }

function traceIn(lane: number) {
  return `M${lane - 20} 0V40L${lane} 60V95`
}

function traceOut(lane: number) {
  return `M${lane + 5} 145V180L${lane + 25} 200V240`
}

const PATHS = [...LANES.map(traceIn), ...LANES.map(traceOut)]

export function SceneLoading() {
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-8 sm:left-1/2"
    >
      <svg viewBox="-50 -10 110 260" className="h-56 overflow-visible" aria-hidden="true">
        <rect
          x={CHIP.x}
          y={CHIP.y}
          width={CHIP.size}
          height={CHIP.size}
          rx="4"
          fill="none"
          stroke="var(--color-accent-soft)"
          strokeOpacity="0.35"
          className="breathe"
        />
        <g
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.3"
        >
          {PATHS.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
        <g
          fill="none"
          stroke="var(--color-accent-soft)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {PATHS.map((path) => (
            <path key={path} d={path} pathLength={1} className="travel" />
          ))}
        </g>
      </svg>
      <p className="breathe font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
        Powering up the board…
      </p>
    </div>
  )
}
